import { useContext } from 'react';
import AppDataContext from '../contexts/AppDataContext';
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

export const useAppData = (): AppDataContextType => {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
};
