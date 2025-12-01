import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Theme, ThemeColors } from '../types';
import { lightTheme, darkTheme, spacing, borderRadius, typography, shadows } from '../utils/theme';
import { storageService } from '../utils/storage';

interface ThemeContextType {
  theme: Theme;
  colors: ThemeColors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  typography: typeof typography;
  shadows: typeof shadows;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [colors, setColors] = useState<ThemeColors>(darkTheme);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    const savedTheme = await storageService.getTheme();
    setTheme(savedTheme);
    setColors(savedTheme === 'light' ? lightTheme : darkTheme);
  };

  const toggleTheme = async () => {
    const newTheme: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    setColors(newTheme === 'light' ? lightTheme : darkTheme);
    await storageService.saveTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      colors, 
      spacing, 
      borderRadius, 
      typography, 
      shadows, 
      toggleTheme 
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
