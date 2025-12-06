import { apiClient } from '../apiClient';
import { type ApiResponse, type Chapter, type ChapterDetailResponse, type CommentBody, type CommentResponseListing, type HotStoryParams, type HotStoryResponse, type PaginatedResponse, type SearchResult,  type StoryResponseListing, type StorySearchParams } from '../../types/api';

export class StoryApi {
  private basePath = '/api/fe/stories';
  // private baseFePath = '/api/stories';
  private baseChapterPath = '/api/fe/chapters';
  private hotStoriesPath = '/api/hot_stories';
  private commentPath = '/api/comments';

  // Get all stories with optional search and pagination
  async getStories(params?: StorySearchParams): Promise<ApiResponse<PaginatedResponse<StoryResponseListing>>> {
    return apiClient.get<PaginatedResponse<StoryResponseListing>>(this.basePath, params as Record<string, unknown>);
  }

  async getStoryDetail(storyId: string): Promise<ApiResponse<StoryResponseListing>> {
    return apiClient.get<StoryResponseListing>(`${this.basePath}/${storyId}`);
  }

  async postStoryComment(comment?: CommentBody): Promise<ApiResponse<CommentResponseListing>> {
    return apiClient.post<CommentResponseListing>(
      `${this.commentPath}`,
      comment
    );
  }

  async getStoryComments(storyId: string, params: { page: number; limit: number; order: 'asc' | 'desc' }): Promise<ApiResponse<PaginatedResponse<CommentResponseListing>>> {
    return apiClient.get<PaginatedResponse<CommentResponseListing>>(`${this.basePath}/${storyId}/comments`, params);
  }

  async getChapterComments(chapterId: string, params: { page: number; limit: number; order: 'asc' | 'desc' }): Promise<ApiResponse<PaginatedResponse<CommentResponseListing>>> {
    return apiClient.get<PaginatedResponse<CommentResponseListing>>(`${this.baseChapterPath}/${chapterId}/comments`, params);
  }

  async searchStorySuggestion(q:string): Promise<ApiResponse<SearchResult[]>> {
    return apiClient.get<SearchResult[]>(`${this.basePath}/search_stories`, { q });
  }
  
  async getStoryChapters(storyId: string, page: number = 1, limit: number = 50): Promise<ApiResponse<PaginatedResponse<Chapter>>> {
    return apiClient.get<PaginatedResponse<Chapter>>(`${this.basePath}/${storyId}/chapters`, { page, limit });
  }

  async getChapterDetail(storyId: string, chapterId: string): Promise<ApiResponse<ChapterDetailResponse>> {
    return apiClient.get<ChapterDetailResponse>(`${this.basePath}/${storyId}/chapters/${chapterId}`);
  }

  async getHotStories(params?: HotStoryParams): Promise<ApiResponse<HotStoryResponse[]>> {
    // The API returns { data: HotStoryResponse[], meta: ... }
    const res = await apiClient.get<{ data: HotStoryResponse[]; meta: unknown }>(
      this.hotStoriesPath,
      params ? (params as unknown as Record<string, unknown>) : undefined
    );
    return {
      ...res,
      data: Array.isArray(res.data) ? res.data : [],
    };
  }

  //  async searchStory(query: string, page: number = 1, limit: number = 5): Promise<ApiResponse<PaginatedResponse<Story>>> {
  //   return apiClient.get<PaginatedResponse<Story>>(`${this.basePath}/search`, { q: query, page, limit });
  // }



}

export const storyApi = new StoryApi();
