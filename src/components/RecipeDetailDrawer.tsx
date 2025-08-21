import React from 'react';
import { X, Clock, ChevronDown, ChevronRight, Users } from 'lucide-react';
import { Recipe } from '../types/Recipe';
import { StarRating } from './StarRating';

interface RecipeDetailDrawerProps {
  recipe: Recipe | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RecipeDetailDrawer: React.FC<RecipeDetailDrawerProps> = ({
  recipe,
  isOpen,
  onClose
}) => {
  const [isTimeExpanded, setIsTimeExpanded] = React.useState(false);

  if (!recipe) return null;

  const nutritionEntries = recipe.nutrients ? Object.entries(recipe.nutrients) : [];

  const formatNutritionKey = (key: string) => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace('Content', '');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 transition-opacity z-40 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 mb-1">
                {recipe.title}
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {recipe.cuisine}
              </span>
            </div>
            <button
              onClick={onClose}
              className="ml-4 p-2 hover:bg-gray-200 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Rating */}
            <div className="flex items-center justify-center">
              <StarRating rating={recipe.rating} size="lg" />
            </div>

            {/* Description */}
            {recipe.description && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                  Description
                </h3>
                <p className="text-gray-700 leading-relaxed">{recipe.description}</p>
              </div>
            )}

            {/* Time Information */}
            <div>
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                Timing
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <button
                  onClick={() => setIsTimeExpanded(!isTimeExpanded)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-gray-400 mr-2" />
                    <span className="font-medium text-gray-900">
                      Total Time: {recipe.total_time ? `${recipe.total_time} minutes` : 'N/A'}
                    </span>
                  </div>
                  {isTimeExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>

                {isTimeExpanded && (
                  <div className="mt-3 pl-7 space-y-2 border-t border-gray-200 pt-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Prep Time:</span>
                      <span className="font-medium">
                        {recipe.prep_time ? `${recipe.prep_time} min` : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cook Time:</span>
                      <span className="font-medium">
                        {recipe.cook_time ? `${recipe.cook_time} min` : 'N/A'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Servings */}
            {recipe.serves && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                  Servings
                </h3>
                <div className="flex items-center bg-gray-50 rounded-lg p-4">
                  <Users className="w-5 h-5 text-gray-400 mr-2" />
                  <span className="font-medium text-gray-900">{recipe.serves}</span>
                </div>
              </div>
            )}

            {/* Nutrition */}
            {nutritionEntries.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
                  Nutrition
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 gap-2">
                    {nutritionEntries.map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center py-1">
                        <span className="text-gray-600 text-sm">
                          {formatNutritionKey(key)}:
                        </span>
                        <span className="font-medium text-gray-900 text-sm">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};