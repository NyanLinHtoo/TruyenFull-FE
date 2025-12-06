import { useState, useEffect, useCallback } from 'react';

export interface ReadingHistoryItem {
  id: string;
  storyId: string;
  title: string;
  slug: string;
  currentChapter: number;
  currentChapterId: string;
  chapterTitle?: string;
  lastReadAt: string;
  url: string;
  currentChapterUrl: string;
}

const READING_HISTORY_KEY = 'novel_reading_history';
const MAX_HISTORY_ITEMS = 5;

export const useReadingHistory = () => {
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryItem[]>([]);

  // Load reading history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(READING_HISTORY_KEY);
      if (stored) {
        const history = JSON.parse(stored) as ReadingHistoryItem[];
        setReadingHistory(history);
      }
    } catch (error) {
      console.error('Error loading reading history:', error);
    }
  }, []);

  // Save reading history to localStorage
  const saveToLocalStorage = useCallback((history: ReadingHistoryItem[]) => {
    try {
      localStorage.setItem(READING_HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving reading history:', error);
    }
  }, []);

  // Add or update reading history item
  const addToHistory = useCallback((item: Omit<ReadingHistoryItem, 'lastReadAt'>) => {
    const newItem: ReadingHistoryItem = {
      ...item,
      lastReadAt: new Date().toISOString(),
    };

    setReadingHistory(prevHistory => {
      // Remove existing item if it exists
      const filteredHistory = prevHistory.filter(
        historyItem => historyItem.storyId !== item.storyId
      );

      // Add new item at the beginning
      const newHistory = [newItem, ...filteredHistory].slice(0, MAX_HISTORY_ITEMS);
      
      // Save to localStorage
      saveToLocalStorage(newHistory);
      
      return newHistory;
    });
  }, [saveToLocalStorage]);

  // Remove item from history
  const removeFromHistory = useCallback((storyId: string) => {
    setReadingHistory(prevHistory => {
      const newHistory = prevHistory.filter(item => item.storyId !== storyId);
      saveToLocalStorage(newHistory);
      return newHistory;
    });
  }, [saveToLocalStorage]);

  // Clear all history
  const clearHistory = useCallback(() => {
    setReadingHistory([]);
    localStorage.removeItem(READING_HISTORY_KEY);
  }, []);

  return {
    readingHistory,
    addToHistory,
    removeFromHistory,
    clearHistory,
  };
};
