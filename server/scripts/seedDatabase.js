import { getDatabase } from '../database/init.js';

const sampleRecipes = [
  {
    cuisine: "Southern Recipes",
    title: "Sweet Potato Pie",
    rating: 4.8,
    prep_time: 15,
    cook_time: 100,
    total_time: 115,
    description: "Shared from a Southern recipe, this homemade sweet potato pie is easy to make with boiled sweet potato. Try it, it may just be the best you've ever tasted!",
    nutrients: {
      "calories": "389 kcal",
      "carbohydrateContent": "48 g",
      "cholesterolContent": "78 mg",
      "fiberContent": "3 g",
      "proteinContent": "5 g",
      "saturatedFatContent": "10 g",
      "sodiumContent": "254 mg",
      "sugarContent": "28 g",
      "fatContent": "21 g",
      "unsaturatedFatContent": "0 g"
    },
    serves: "8 servings"
  },
  {
    cuisine: "Italian",
    title: "Classic Margherita Pizza",
    rating: 4.7,
    prep_time: 20,
    cook_time: 15,
    total_time: 35,
    description: "A traditional Italian pizza with fresh mozzarella, basil, and tomato sauce on a crispy thin crust.",
    nutrients: {
      "calories": "285 kcal",
      "carbohydrateContent": "36 g",
      "cholesterolContent": "22 mg",
      "fiberContent": "2 g",
      "proteinContent": "12 g",
      "saturatedFatContent": "5 g",
      "sodiumContent": "640 mg",
      "sugarContent": "4 g",
      "fatContent": "11 g"
    },
    serves: "4 servings"
  },
  {
    cuisine: "Mexican",
    title: "Chicken Tacos with Lime",
    rating: 4.6,
    prep_time: 25,
    cook_time: 15,
    total_time: 40,
    description: "Delicious chicken tacos with fresh lime, cilantro, and spicy seasonings served in soft tortillas.",
    nutrients: {
      "calories": "245 kcal",
      "carbohydrateContent": "18 g",
      "cholesterolContent": "65 mg",
      "fiberContent": "3 g",
      "proteinContent": "20 g",
      "saturatedFatContent": "3 g",
      "sodiumContent": "580 mg",
      "sugarContent": "2 g",
      "fatContent": "12 g"
    },
    serves: "6 servings"
  },
  {
    cuisine: "Asian",
    title: "Vegetable Stir Fry",
    rating: 4.4,
    prep_time: 15,
    cook_time: 10,
    total_time: 25,
    description: "A healthy and colorful vegetable stir fry with soy sauce, ginger, and garlic over steamed rice.",
    nutrients: {
      "calories": "180 kcal",
      "carbohydrateContent": "28 g",
      "cholesterolContent": "0 mg",
      "fiberContent": "5 g",
      "proteinContent": "6 g",
      "saturatedFatContent": "1 g",
      "sodiumContent": "720 mg",
      "sugarContent": "8 g",
      "fatContent": "6 g"
    },
    serves: "4 servings"
  },
  {
    cuisine: "French",
    title: "Chocolate Soufflé",
    rating: 4.9,
    prep_time: 30,
    cook_time: 20,
    total_time: 50,
    description: "An elegant and airy chocolate soufflé that's perfect for special occasions and impressing guests.",
    nutrients: {
      "calories": "320 kcal",
      "carbohydrateContent": "28 g",
      "cholesterolContent": "155 mg",
      "fiberContent": "3 g",
      "proteinContent": "8 g",
      "saturatedFatContent": "12 g",
      "sodiumContent": "85 mg",
      "sugarContent": "24 g",
      "fatContent": "20 g"
    },
    serves: "6 servings"
  }
];

console.log('🌱 Seeding database with sample recipes...');

const db = getDatabase();

// Clear existing data
db.run('DELETE FROM recipes', (err) => {
  if (err) {
    console.error('Error clearing recipes:', err);
    return;
  }

  // Insert sample recipes
  const insertQuery = `
    INSERT INTO recipes (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  let completed = 0;
  const total = sampleRecipes.length;

  sampleRecipes.forEach((recipe) => {
    const values = [
      recipe.cuisine,
      recipe.title,
      recipe.rating,
      recipe.prep_time,
      recipe.cook_time,
      recipe.total_time,
      recipe.description,
      JSON.stringify(recipe.nutrients),
      recipe.serves
    ];

    db.run(insertQuery, values, function(err) {
      if (err) {
        console.error('Error inserting recipe:', err);
        return;
      }

      completed++;
      console.log(`✅ Inserted: ${recipe.title}`);

      if (completed === total) {
        console.log(`🎉 Successfully seeded ${total} recipes!`);
        process.exit(0);
      }
    });
  });
});