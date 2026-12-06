import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'hikemate-theme';
const ThemeContext = createContext(null);

// index.html applies the saved theme before React loads; we start from that state.
export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
    } catch {
      // Storage may be blocked (private mode); the theme still works for this visit.
    }
  }, [dark]);

  return (
    <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
