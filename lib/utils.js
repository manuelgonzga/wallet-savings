// Funciones para manejo correcto de fechas (misma lógica que GraphCard)
const extractDateString = (dateStr) => {
  if (!dateStr) return null;
  if (dateStr.includes(" ")) return dateStr.split(" ")[0];
  if (dateStr.includes("T")) return dateStr.split("T")[0];
  return dateStr;
};

const parseDateWithoutTimezone = (dateStr) => {
  return new Date(dateStr + "T00:00:00");
};

export function formatDate(dateString) {
  if (!dateString) return "";

  // Usar la misma lógica de extracción de fecha que en las cards
  const dateOnly = extractDateString(dateString);
  if (!dateOnly) return "";

  // Crear fecha local sin zona horaria (misma lógica que GraphCard)
  const date = parseDateWithoutTimezone(dateOnly);

  // Validar que la fecha sea válida
  if (isNaN(date.getTime())) return "";

  // Obtener nombre completo del mes en inglés
  const monthName = date.toLocaleString("en-US", { month: "long" });
  const day = date.getDate();
  const year = date.getFullYear();

  return `${day} ${monthName}, ${year}`;
}
