import { apiClient } from '../apiClient';
import type {  Category, ApiResponse } from '../../types/api';

export class CategoryApi {
  private basePath = '/api/fe/categories';

  // Get all categories
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return apiClient.get<Category[]>(this.basePath);
  }

  // Get category by ID
  async getCategoryById(id: string): Promise<ApiResponse<Category>> {
    return apiClient.get<Category>(`${this.basePath}/${id}`);
  }

  // Get category by slug
  async getCategoryBySlug(slug: string): Promise<ApiResponse<Category>> {
    return apiClient.get<Category>(`${this.basePath}/slug/${slug}`);
  }
}

export const categoryApi = new CategoryApi();
