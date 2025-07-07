export function formatDate(dateString) {
  if (!dateString) return "";

  let dateOnly = "";
  if (dateString.includes("T")) {
    dateOnly = dateString.split("T")[0];
  } else if (dateString.includes(" ")) {
    dateOnly = dateString.split(" ")[0];
  } else {
    dateOnly = dateString;
  }

  const [year, month, day] = dateOnly.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  // Obtener nombre completo del mes en inglés
  const monthName = date.toLocaleString("en-US", { month: "long" });

  return `${day} ${monthName}, ${year}`;
}
