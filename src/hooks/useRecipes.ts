import { useState, useEffect, useCallback } from 'react';
import { Recipe, PaginatedResponse, SearchFilters } from '../types/Recipe';
import { apiService } from '../services/api';

interface UseRecipesState {
  recipes: Recipe[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface UseRecipesReturn extends UseRecipesState {
  loadRecipes: (page?: number, limit?: number) => Promise<void>;
  searchRecipes: (filters: SearchFilters) => Promise<void>;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  clearError: () => void;
}

export const useRecipes = (initialLimit: number = 15): UseRecipesReturn => {
  const [state, setState] = useState<UseRecipesState>({
    recipes: [],
    loading: true,
    error: null,
    pagination: {
      page: 1,
      limit: initialLimit,
      total: 0,
      totalPages: 0
    }
  });

  const updateState = (updates: Partial<UseRecipesState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const clearError = useCallback(() => {
    updateState({ error: null });
  }, []);

  const loadRecipes = useCallback(async (page?: number, limit?: number) => {
    const currentPage = page ?? state.pagination.page;
    const currentLimit = limit ?? state.pagination.limit;

    updateState({ loading: true, error: null });

    try {
      const response: PaginatedResponse<Recipe> = await apiService.getRecipes(currentPage, currentLimit);
      
      updateState({
        recipes: response.data,
        loading: false,
        pagination: {
          page: response.page,
          limit: response.limit,
          total: response.total,
          totalPages: response.totalPages
        }
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load recipes';
      updateState({
        recipes: [],
        loading: false,
        error: errorMessage
      });
    }
  }, [state.pagination.page, state.pagination.limit]);

  const searchRecipes = useCallback(async (filters: SearchFilters) => {
    updateState({ loading: true, error: null });

    try {
      const response: PaginatedResponse<Recipe> = await apiService.searchRecipes(filters);
      
      updateState({
        recipes: response.data,
        loading: false,
        pagination: {
          page: response.page,
          limit: response.limit,
          total: response.total,
          totalPages: response.totalPages
        }
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to search recipes';
      updateState({
        recipes: [],
        loading: false,
        error: errorMessage
      });
    }
  }, []);

  const setPage = useCallback((page: number) => {
    updateState({
      pagination: { ...state.pagination, page }
    });
  }, [state.pagination]);

  const setLimit = useCallback((limit: number) => {
    updateState({
      pagination: { ...state.pagination, limit, page: 1 }
    });
  }, [state.pagination]);

  // Load initial data
  useEffect(() => {
    loadRecipes();
  }, [state.pagination.page, state.pagination.limit]);

  return {
    ...state,
    loadRecipes,
    searchRecipes,
    setPage,
    setLimit,
    clearError
  };
};