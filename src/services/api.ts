import { Recipe, PaginatedResponse, SearchFilters } from '../types/Recipe';

const API_BASE_URL = 'http://localhost:3001/api';

class ApiService {
  private async fetchWithErrorHandling<T>(url: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Unable to connect to the server. Please make sure the backend is running.');
      }
      throw error;
    }
  }

  async getRecipes(page: number = 1, limit: number = 15): Promise<PaginatedResponse<Recipe>> {
    const url = `${API_BASE_URL}/recipes?page=${page}&limit=${limit}`;
    return this.fetchWithErrorHandling<PaginatedResponse<Recipe>>(url);
  }

  async searchRecipes(filters: SearchFilters): Promise<PaginatedResponse<Recipe>> {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const url = `${API_BASE_URL}/recipes/search?${params.toString()}`;
    return this.fetchWithErrorHandling<PaginatedResponse<Recipe>>(url);
  }

  async createRecipe(recipe: Partial<Recipe>): Promise<{ message: string; id: number }> {
    return this.fetchWithErrorHandling(`${API_BASE_URL}/recipes`, {
      method: 'POST',
      body: JSON.stringify(recipe),
    });
  }
}

export const apiService = new ApiService();