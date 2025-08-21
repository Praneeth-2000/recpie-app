import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { SearchFilters } from '../types/Recipe';

interface RecipeFiltersProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  onClearFilters: () => void;
  isLoading?: boolean;
}

export const RecipeFilters: React.FC<RecipeFiltersProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
  isLoading = false
}) => {
  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value || undefined,
      page: 1 // Reset to first page when filtering
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== undefined && value !== null && value !== ''
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-gray-500" />
        <h3 className="text-lg font-medium text-gray-900">Filter Recipes</h3>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            disabled={isLoading}
            className="ml-auto text-sm text-red-600 hover:text-red-800 disabled:opacity-50 flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by title..."
            value={filters.title || ''}
            onChange={(e) => handleFilterChange('title', e.target.value)}
            disabled={isLoading}
            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
          />
        </div>

        <input
          type="text"
          placeholder="Cuisine..."
          value={filters.cuisine || ''}
          onChange={(e) => handleFilterChange('cuisine', e.target.value)}
          disabled={isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
        />

        <input
          type="text"
          placeholder="Rating (e.g., >=4.5)"
          value={filters.rating || ''}
          onChange={(e) => handleFilterChange('rating', e.target.value)}
          disabled={isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
        />

        <input
          type="text"
          placeholder="Total time (e.g., <=60)"
          value={filters.total_time || ''}
          onChange={(e) => handleFilterChange('total_time', e.target.value)}
          disabled={isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
        />

        <input
          type="text"
          placeholder="Calories (e.g., <=400)"
          value={filters.calories || ''}
          onChange={(e) => handleFilterChange('calories', e.target.value)}
          disabled={isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-100"
        />
      </div>

      <div className="mt-3 text-xs text-gray-500">
        <p>Use operators for numeric filters: <code className="bg-gray-100 px-1 rounded">&lt;=</code>, <code className="bg-gray-100 px-1 rounded">&gt;=</code>, <code className="bg-gray-100 px-1 rounded">=</code></p>
        <p>Examples: <code className="bg-gray-100 px-1 rounded">rating: &gt;=4.5</code>, <code className="bg-gray-100 px-1 rounded">calories: &lt;=400</code>, <code className="bg-gray-100 px-1 rounded">total_time: =30</code></p>
      </div>
    </div>
  );
};