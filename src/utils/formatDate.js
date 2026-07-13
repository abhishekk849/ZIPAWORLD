// Indian Style Date Formatter DD-MMM-YYYY
export function formatDate(dateString) {
  if (!dateString) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(new Date(`${dateString}T00:00:00`));
  } catch {
    return dateString;
  }
}
