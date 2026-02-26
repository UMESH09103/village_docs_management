import { createContext, useContext, useState, useEffect } from 'react';

// Define the shape of the context value
const NewsContext = createContext({
  newsList: [],
  setNewsList: () => {},
});

export function NewsProvider({ children }) {
  const [newsList, setNewsList] = useState(() => {
    try {
      const savedNews = localStorage.getItem('newsList');
      return savedNews ? JSON.parse(savedNews) : [];
    } catch (error) {
      console.error('NewsContext: Failed to parse saved news from localStorage:', error);
      localStorage.removeItem('newsList'); // Clear invalid data
      return [];
    }
  });

  // Save newsList to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('newsList', JSON.stringify(newsList));
    } catch (error) {
      console.error('NewsContext: Failed to save news to localStorage:', error);
      // Optionally notify user or fallback to in-memory storage
    }
  }, [newsList]);

  return (
    <NewsContext.Provider value={{ newsList, setNewsList }}>
      {children}
    </NewsContext.Provider>
  );
}

export function useNews() {
  const context = useContext(NewsContext);
  if (context === undefined) {
    throw new Error('useNews must be used within a NewsProvider');
  }
  return context;
}