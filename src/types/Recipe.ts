export interface NutritionInfo {
  calories?: string;
  carbohydrateContent?: string;
  cholesterolContent?: string;
  fiberContent?: string;
  proteinContent?: string;
  saturatedFatContent?: string;
  sodiumContent?: string;
  sugarContent?: string;
  fatContent?: string;
  unsaturatedFatContent?: string;
}

export interface Recipe {
  id: number;
  cuisine: string;
  title: string;
  rating: number | null;
  prep_time: number | null;
  cook_time: number | null;
  total_time: number | null;
  description: string;
  nutrients: NutritionInfo | null;
  serves: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  data: T[];
}

export interface SearchFilters {
  title?: string;
  cuisine?: string;
  rating?: string;
  total_time?: string;
  calories?: string;
  page?: number;
  limit?: number;
}