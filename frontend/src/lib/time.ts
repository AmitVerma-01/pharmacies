export const IST_TIMEZONE = "Asia/Kolkata";

export function formatIST(
  dateInput: string | Date | null | undefined,
  locale: "en" | "hi" = "en"
): string {
  if (!dateInput) return locale === "hi" ? "उपलब्ध नहीं" : "Not available";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput);

  return (
    new Intl.DateTimeFormat(locale === "hi" ? "hi-IN" : "en-IN", {
      timeZone: IST_TIMEZONE,
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(d) + " IST"
  );
}

export function formatISTDateOnly(
  dateInput: string | Date | null | undefined,
  locale: "en" | "hi" = "en"
): string {
  if (!dateInput) return locale === "hi" ? "उपलब्ध नहीं" : "Not available";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return String(dateInput);

  return new Intl.DateTimeFormat(locale === "hi" ? "hi-IN" : "en-IN", {
    timeZone: IST_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}
