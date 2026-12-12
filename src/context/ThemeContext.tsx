import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeId = 'swiss-ivory' | 'archival-white' | 'graphite-lab';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  swatch: [string, string, string];
  isDark: boolean;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'swiss-ivory',
    label: 'Warm Ivory (Default)',
    swatch: ['#F4F1EA', '#202522', '#D95D39'],
    isDark: false,
  },
  {
    id: 'archival-white',
    label: 'Archival Paper',
    swatch: ['#FFFFFF', '#1A1D1B', '#4E6E60'],
    isDark: false,
  },
  {
    id: 'graphite-lab',
    label: 'Graphite Charcoal',
    swatch: ['#181B19', '#F2EFE9', '#E06C48'],
    isDark: true,
  },
];

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'swiss-ivory',
  setTheme: () => {},
  isDark: false,
});

const STORAGE_KEY = 'derangement-lab-theme-v2';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
      if (saved && THEME_OPTIONS.some((opt) => opt.id === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'swiss-ivory';
  });

  const currentOption = THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (currentOption.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme, currentOption.isDark]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme: setThemeState,
        isDark: currentOption.isDark,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
