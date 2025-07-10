// constants/colors.js

const forestTheme = {
  primary: "#2E7D32",     // Verde bosque principal (mantén este)
  background: "#F1F8E9",  // Verde muy claro, más suave y cálido
  text: "#1B5E20",        // Verde oscuro, legible
  border: "#AED581",      // Verde claro, amigable para bordes
  white: "#FFFFFF",
  textLight: "#81C784",   // Verde medio para textos secundarios
  expense: "#D32F2F",     // Rojo más suave que "#C62828" para que no sea tan agresivo
  income: "#43A047",      // Verde brillante, más optimista para ingresos
  card: "#FFFFFF",        // Tarjetas blancas limpias
  shadow: "rgba(0,0,0,0.2)", // Sombra más suave y realista
};

const forestNightTheme = {
  primary: "#2E7D32",       // Verde bosque principal (se mantiene)
  background: "#0D1B16",    // Verde pino muy oscuro, casi negro (más cálido que negro puro)
  text: "#D0E8D0",          // Verde grisáceo claro para textos principales
  border: "#4CAF50",        // Verde medio para contornos y separadores
  white: "#1B2A24",         // Gris muy oscuro-verde para elementos de contraste suave
  textLight: "#A5D6A7",     // Verde claro para textos secundarios y detalles
  expense: "#E57373",       // Rojo pastel suave, cálido y visible en fondo oscuro
  income: "#81C784",        // Verde brillante equilibrado para ingresos
  card: "#162720",          // Tarjetas con verde pino profundo, da sensación de “bloque”
  shadow: "rgba(0,0,0,0.5)", // Sombra más difusa y suave para resaltar sin ser dura
};

export const THEMES = {
  forest: forestTheme,
  forestNight: forestNightTheme,
};

// 👇 change this to switch theme
export const COLORS = THEMES.forest;