// context/ThemeContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const forestTheme = {
  primary: "#2E7D32",     // Verde bosque principal
  background: "#F1F8E9",  // Verde muy claro, más suave y cálido
  text: "#1B5E20",        // Verde oscuro, legible
  border: "#AED581",      // Verde claro, amigable para bordes
  white: "#FFFFFF",
  textLight: "#81C784",   // Verde medio para textos secundarios
  textSecondary: "#81C784",
  expense: "#D32F2F",     // Rojo más suave
  income: "#43A047",      // Verde brillante, más optimista para ingresos
  card: "#FFFFFF",        // Tarjetas blancas limpias
  shadow: "rgba(0,0,0,0.2)", // Sombra más suave y realista
  surface: "#E8F5E8",     // Superficie para elementos secundarios
};

const forestNightTheme = {
  primary: "#2E7D32",       // Verde bosque principal (se mantiene)
  background: "#0D1B16",    // Verde pino muy oscuro, casi negro
  text: "#D0E8D0",          // Verde grisáceo claro para textos principales
  border: "#4CAF50",        // Verde medio para contornos y separadores
  white: "#1B2A24",         // Gris muy oscuro-verde para elementos de contraste suave
  textLight: "#A5D6A7",     // Verde claro para textos secundarios y detalles
  textSecondary: "#A5D6A7",
  expense: "#E57373",       // Rojo pastel suave, cálido y visible en fondo oscuro
  income: "#81C784",        // Verde brillante equilibrado para ingresos
  card: "#162720",          // Tarjetas con verde pino profundo
  shadow: "rgba(0,0,0,0.5)", // Sombra más difusa y suave
  surface: "#1E3A28",       // Superficie para elementos secundarios
};

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [colors, setColors] = useState(forestTheme);

  useEffect(() => {
    setColors(isDarkMode ? forestNightTheme : forestTheme);
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const setTheme = (darkMode) => {
    setIsDarkMode(darkMode);
  };

  const value = {
    colors,
    isDarkMode,
    toggleTheme,
    setTheme,
    COLORS: colors, // Para compatibilidad con código existente
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Exportar temas para compatibilidad
export const THEMES = {
  forest: forestTheme,
  forestNight: forestNightTheme,
};

// Exportar colores por defecto como fallback
export const COLORS = forestTheme;
