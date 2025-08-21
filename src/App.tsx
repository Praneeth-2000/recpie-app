import React, { useState, useEffect } from 'react';
import { ChefHat, AlertCircle, RefreshCw } from 'lucide-react';
import { Recipe, SearchFilters } from './types/Recipe';
import { RecipeTable } from './components/RecipeTable';
import { RecipeDetailDrawer } from './components/RecipeDetailDrawer';
import { RecipeFilters } from './components/RecipeFilters';
import { Pagination } from './components/Pagination';
import { useRecipes } from './hooks/useRecipes';

function App() {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({});
  const [isSearching, setIsSearching] = useState(false);

  const {
    recipes,
    loading,
    error,
    pagination,
    loadRecipes,
    searchRecipes,
    setPage,
    setLimit,
    clearError
  } = useRecipes(15);

  // Handle recipe selection
  const handleRecipeClick = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setSelectedRecipe(null);
  };

  // Handle filtering
  const handleFiltersChange = async (filters: SearchFilters) => {
    setSearchFilters(filters);
    setIsSearching(true);

    const hasActiveFilters = Object.values(filters).some(value => 
      value !== undefined && value !== null && value !== ''
    );

    try {
      if (hasActiveFilters) {
        await searchRecipes({ ...filters, limit: pagination.limit });
      } else {
        await loadRecipes(1, pagination.limit);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearFilters = async () => {
    setSearchFilters({});
    setIsSearching(true);
    try {
      await loadRecipes(1, pagination.limit);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle pagination
  const handlePageChange = async (page: number) => {
    const hasActiveFilters = Object.values(searchFilters).some(value => 
      value !== undefined && value !== null && value !== ''
    );

    if (hasActiveFilters) {
      await searchRecipes({ ...searchFilters, page, limit: pagination.limit });
    } else {
      setPage(page);
    }
  };

  const handleItemsPerPageChange = async (newLimit: number) => {
    const hasActiveFilters = Object.values(searchFilters).some(value => 
      value !== undefined && value !== null && value !== ''
    );

    if (hasActiveFilters) {
      await searchRecipes({ ...searchFilters, page: 1, limit: newLimit });
    } else {
      setLimit(newLimit);
    }
  };

  // Retry functionality
  const handleRetry = async () => {
    clearError();
    const hasActiveFilters = Object.values(searchFilters).some(value => 
      value !== undefined && value !== null && value !== ''
    );

    if (hasActiveFilters) {
      await searchRecipes({ ...searchFilters, limit: pagination.limit });
    } else {
      await loadRecipes(pagination.page, pagination.limit);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <ChefHat className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Recipe Manager</h1>
                <p className="text-sm text-gray-600">Discover and explore delicious recipes</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <AlertCircle className="w-5 h-5 text-red-400 mr-3 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800 mb-1">Error</h3>
              <p className="text-sm text-red-700">{error}</p>
              <button
                onClick={handleRetry}
                className="mt-2 inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-red-800 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <RecipeFilters
          filters={searchFilters}
          onFiltersChange={handleFiltersChange}
          onClearFilters={handleClearFilters}
          isLoading={loading || isSearching}
        />

        {/* Recipe Table */}
        <div className="mb-6">
          <RecipeTable
            recipes={recipes}
            onRecipeClick={handleRecipeClick}
            isLoading={loading || isSearching}
          />
        </div>

        {/* Pagination */}
        {pagination.totalPages > 0 && (
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            itemsPerPage={pagination.limit}
            onPageChange={handlePageChange}
            onItemsPerPageChange={handleItemsPerPageChange}
            isLoading={loading || isSearching}
          />
        )}
      </main>

      {/* Recipe Detail Drawer */}
      <RecipeDetailDrawer
        recipe={selectedRecipe}
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
      />
    </div>
  );
}

export default App;