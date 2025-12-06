import { apiClient } from '../apiClient';
import type { Genre,  ApiResponse } from '../../types/api';

export class GenreApi {
  private basePath = '/api/fe/genres';

  // Get all genres
  async getGenres(): Promise<ApiResponse<Genre[]>> {
    return apiClient.get<Genre[]>(this.basePath);
  }

  // Get genre by ID
  async getGenreById(id: string): Promise<ApiResponse<Genre>> {
    return apiClient.get<Genre>(`${this.basePath}/${id}`);
  }

  // Get genre by slug
  async getGenreBySlug(slug: string): Promise<ApiResponse<Genre>> {
    return apiClient.get<Genre>(`${this.basePath}/slug/${slug}`);
  }

  // Get popular genres
  async getPopularGenres(limit: number = 10): Promise<ApiResponse<Genre[]>> {
    return apiClient.get<Genre[]>(`${this.basePath}/popular`, { limit });
  }
}



export const genreApi = new GenreApi();