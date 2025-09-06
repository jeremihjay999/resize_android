import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { colors } from '../constants/colors';
import { config } from '../constants/config';

interface AppContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  theme: typeof colors.light;
  defaultQuality: number;
  setDefaultQuality: (quality: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const colorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === 'dark');
  const [defaultQuality, setDefaultQuality] = useState(config.defaultCompressionQuality);

  // Get the current theme based on dark mode setting
  const theme = isDarkMode ? colors.dark : colors.light;

  // Load saved settings on app start
  useEffect(() => {
    const loadSettings = async () => {
      try {
        // Load dark mode setting
        const darkModeSetting = await AsyncStorage.getItem('darkMode');
        if (darkModeSetting !== null) {
          setIsDarkMode(darkModeSetting === 'true');
        }
        
        // Load default quality setting
        const qualitySetting = await AsyncStorage.getItem('defaultQuality');
        if (qualitySetting !== null) {
          setDefaultQuality(parseFloat(qualitySetting));
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    
    loadSettings();
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const newValue = !prev;
      // Save to AsyncStorage
      AsyncStorage.setItem('darkMode', newValue.toString());
      return newValue;
    });
  };

  return (
    <AppContext.Provider value={{ 
      isDarkMode, 
      toggleDarkMode,
      theme,
      defaultQuality,
      setDefaultQuality
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
} 