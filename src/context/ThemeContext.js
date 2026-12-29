import React, { createContext, useState, useContext } from "react";

const ThemeContext = createContext(null);

export const themes = {
  light: {
    background: "#F6F4EF",
    surface: "#FFFFFF",
    surfaceMuted: "#EEEAE2",
    card: "#FFFFFF",
    text: "#222A24",
    muted: "#737A72",
    primary: "#B9472D",
    primaryDark: "#91351F",
    primarySoft: "#F9EAE4",
    accent: "#D6A149",
    accentSoft: "#F8EFD9",
    border: "#E4DED3",
    success: "#2F7651",
    danger: "#B5473D",
    warning: "#A96719",
  },
  dark: {
    background: "#121915",
    surface: "#1D2721",
    surfaceMuted: "#28342C",
    card: "#1D2721",
    text: "#F4F1E9",
    muted: "#AFB8B0",
    primary: "#E27A57",
    primaryDark: "#C95F40",
    primarySoft: "#382720",
    accent: "#E4B75D",
    accentSoft: "#3A3222",
    border: "#37443B",
    success: "#75C296",
    danger: "#F18479",
    warning: "#E8B35D",
  },
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const toggleTheme = () => setIsDark((prev) => !prev);
  const theme = isDark ? themes.dark : themes.light;

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};