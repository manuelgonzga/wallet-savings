// constants/colors.js

const forestTheme = {
  primary: "#2E7D32",     // Verde bosque principal (mantén este)
  primaryLight: "#E8F5E8", // Verde muy claro para fondos seleccionados
  background: "#F1F8E9",  // Verde muy claro, más suave y cálido
  text: "#1B5E20",        // Verde oscuro, legible
  textPrimary: "#1B5E20", // Verde oscuro para títulos
  border: "#AED581",      // Verde claro, amigable para bordes
  white: "#FFFFFF",
  textLight: "#81C784",   // Verde medio para textos secundarios
  textSecondary: "#81C784",
  expense: "#D32F2F",     // Rojo más suave que "#C62828" para que no sea tan agresivo
  income: "#43A047",      // Verde brillante, más optimista para ingresos
  error: "#D32F2F",       // Color de error
  success: "#43A047",     // Color de éxito
  card: "#FFFFFF",        // Tarjetas blancas limpias
  shadow: "rgba(0,0,0,0.2)", // Sombra más suave y realista
  surface: "#E8F5E8",     // Superficie para elementos secundarios
};

export const THEMES = {
  forest: forestTheme,
};

// Exportar tema por defecto como fallback estático
export const COLORS = forestTheme;
