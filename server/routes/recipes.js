import express from 'express';
import { body, query, validationResult } from 'express-validator';
import { getDatabase } from '../database/init.js';

const router = express.Router();

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: {
        message: 'Validation failed',
        details: errors.array()
      }
    });
  }
  next();
};

// Helper function to parse numeric values and handle NaN
const parseNumericValue = (value) => {
  if (value === null || value === undefined || value === '' || value === 'NaN') {
    return null;
  }
  const parsed = parseFloat(value);
  return isNaN(parsed) ? null : parsed;
};

// Helper function to parse calories from nutrients
const parseCalories = (nutrients) => {
  if (!nutrients || typeof nutrients !== 'object') return null;
  
  const calories = nutrients.calories;
  if (!calories) return null;
  
  // Extract numeric value from "389 kcal" format
  const match = calories.toString().match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : null;
};

// GET /api/recipes - Get all recipes with pagination and sorting
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
], handleValidationErrors, (req, res) => {
  const db = getDatabase();
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  // Get total count
  db.get('SELECT COUNT(*) as total FROM recipes', (err, countResult) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        error: {
          message: 'Failed to fetch recipes count',
          details: err.message
        }
      });
    }

    const total = countResult.total;

    // Get paginated and sorted recipes
    const query = `
      SELECT id, cuisine, title, rating, prep_time, cook_time, total_time, 
             description, nutrients, serves, created_at
      FROM recipes 
      ORDER BY rating DESC, title ASC
      LIMIT ? OFFSET ?
    `;

    db.all(query, [limit, offset], (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({
          error: {
            message: 'Failed to fetch recipes',
            details: err.message
          }
        });
      }

      // Parse nutrients JSON for each recipe
      const recipes = rows.map(recipe => ({
        ...recipe,
        nutrients: recipe.nutrients ? JSON.parse(recipe.nutrients) : null
      }));

      res.json({
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        data: recipes
      });
    });
  });
});

// GET /api/recipes/search - Search recipes with filters
router.get('/search', [
  query('calories').optional().matches(/^(<=?|>=?|=)\d+(\.\d+)?$/).withMessage('Invalid calories format. Use: <=400, >=200, =300, <400, >200'),
  query('title').optional().isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),
  query('cuisine').optional().isLength({ min: 1, max: 100 }).withMessage('Cuisine must be between 1 and 100 characters'),
  query('total_time').optional().matches(/^(<=?|>=?|=)\d+$/).withMessage('Invalid total_time format. Use: <=60, >=30, =45'),
  query('rating').optional().matches(/^(<=?|>=?|=)\d+(\.\d+)?$/).withMessage('Invalid rating format. Use: <=4.5, >=4.0, =5.0'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
], handleValidationErrors, (req, res) => {
  const db = getDatabase();
  const { calories, title, cuisine, total_time, rating, page = 1, limit = 10 } = req.query;

  let whereConditions = [];
  let queryParams = [];

  // Build dynamic WHERE conditions
  if (title) {
    whereConditions.push('title LIKE ?');
    queryParams.push(`%${title}%`);
  }

  if (cuisine) {
    whereConditions.push('cuisine LIKE ?');
    queryParams.push(`%${cuisine}%`);
  }

  if (rating) {
    const match = rating.match(/^(<=?|>=?|=)(\d+(?:\.\d+)?)$/);
    if (match) {
      const operator = match[1] === '=' ? '=' : match[1];
      const value = parseFloat(match[2]);
      whereConditions.push(`rating ${operator} ?`);
      queryParams.push(value);
    }
  }

  if (total_time) {
    const match = total_time.match(/^(<=?|>=?|=)(\d+)$/);
    if (match) {
      const operator = match[1] === '=' ? '=' : match[1];
      const value = parseInt(match[2]);
      whereConditions.push(`total_time ${operator} ?`);
      queryParams.push(value);
    }
  }

  // For calories, we need to extract from JSON nutrients
  let caloriesCondition = '';
  if (calories) {
    const match = calories.match(/^(<=?|>=?|=)(\d+(?:\.\d+)?)$/);
    if (match) {
      const operator = match[1] === '=' ? '=' : match[1];
      const value = parseFloat(match[2]);
      caloriesCondition = `AND CAST(substr(json_extract(nutrients, '$.calories'), 1, instr(json_extract(nutrients, '$.calories'), ' ') - 1) AS REAL) ${operator} ${value}`;
    }
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
  const fullWhereClause = whereClause + caloriesCondition;

  // Get total count for pagination
  const countQuery = `SELECT COUNT(*) as total FROM recipes ${fullWhereClause}`;
  
  db.get(countQuery, queryParams, (err, countResult) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        error: {
          message: 'Failed to search recipes',
          details: err.message
        }
      });
    }

    const total = countResult.total;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Get filtered recipes
    const searchQuery = `
      SELECT id, cuisine, title, rating, prep_time, cook_time, total_time, 
             description, nutrients, serves, created_at
      FROM recipes 
      ${fullWhereClause}
      ORDER BY rating DESC, title ASC
      LIMIT ? OFFSET ?
    `;

    db.all(searchQuery, [...queryParams, parseInt(limit), offset], (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({
          error: {
            message: 'Failed to search recipes',
            details: err.message
          }
        });
      }

      // Parse nutrients JSON for each recipe
      const recipes = rows.map(recipe => ({
        ...recipe,
        nutrients: recipe.nutrients ? JSON.parse(recipe.nutrients) : null
      }));

      res.json({
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
        data: recipes
      });
    });
  });
});

// POST /api/recipes - Create a new recipe
router.post('/', [
  body('title').notEmpty().withMessage('Title is required'),
  body('cuisine').optional().isLength({ max: 255 }),
  body('rating').optional().isFloat({ min: 0, max: 5 }),
  body('prep_time').optional().isInt({ min: 0 }),
  body('cook_time').optional().isInt({ min: 0 }),
  body('total_time').optional().isInt({ min: 0 }),
  body('description').optional().isLength({ max: 5000 }),
  body('serves').optional().isLength({ max: 100 })
], handleValidationErrors, (req, res) => {
  const db = getDatabase();
  const {
    cuisine,
    title,
    rating,
    prep_time,
    cook_time,
    total_time,
    description,
    nutrients,
    serves
  } = req.body;

  const query = `
    INSERT INTO recipes (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    cuisine || null,
    title,
    parseNumericValue(rating),
    parseNumericValue(prep_time),
    parseNumericValue(cook_time),
    parseNumericValue(total_time),
    description || null,
    nutrients ? JSON.stringify(nutrients) : null,
    serves || null
  ];

  db.run(query, values, function(err) {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        error: {
          message: 'Failed to create recipe',
          details: err.message
        }
      });
    }

    res.status(201).json({
      message: 'Recipe created successfully',
      id: this.lastID
    });
  });
});

export default router;