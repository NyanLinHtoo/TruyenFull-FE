import React, { createContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { genreApi } from '../api/endpoints/genres';
import { categoryApi } from '../api/endpoints/categories';
import type { Genre, Category } from '../types/api';

interface AppDataContextType {
  genres: Genre[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
  refetchGenres: () => Promise<void>;
  refetchCategories: () => Promise<void>;
  refetchAll: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

interface AppDataProviderProps {
  children: ReactNode;
}

export const AppDataProvider: React.FC<AppDataProviderProps> = ({ children }) => {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGenres = async (): Promise<Genre[]> => {
    try {
      const response = await genreApi.getGenres();
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch genres');
      }
    } catch (err) {
      console.error('Error fetching genres:', err);
      throw err;
    }
  };

  const fetchCategories = async (): Promise<Category[]> => {
    try {
      const response = await categoryApi.getCategories();
      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch categories');
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      throw err;
    }
  };

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const [genresData, categoriesData] = await Promise.all([
        fetchGenres(),
        fetchCategories()
      ]);
      
      setGenres(genresData);
      setCategories(categoriesData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load app data';
      setError(errorMessage);
      console.error('Error loading initial app data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refetchGenres = async () => {
    try {
      const genresData = await fetchGenres();
      setGenres(genresData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refetch genres';
      setError(errorMessage);
    }
  };

  const refetchCategories = async () => {
    try {
      const categoriesData = await fetchCategories();
      setCategories(categoriesData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refetch categories';
      setError(errorMessage);
    }
  };

  const refetchAll = async () => {
    await loadInitialData();
  };

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const value: AppDataContextType = {
    genres,
    categories,
    isLoading,
    error,
    refetchGenres,
    refetchCategories,
    refetchAll,
  };

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
};

export default AppDataContext;
