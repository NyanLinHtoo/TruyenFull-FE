// Main API exports - single entry point for all API calls
export { apiClient } from './apiClient';
export { storyApi } from './endpoints/stories';
export { genreApi } from './endpoints/genres';
export { categoryApi } from './endpoints/categories';
export { authApi } from './endpoints/auth';

// Type exports
export * from '../types/api';
