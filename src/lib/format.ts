const TIME_ZONE = "America/El_Salvador";

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
const dayAndMonth = new Intl.DateTimeFormat("es-SV", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
});
const fullDate = new Intl.DateTimeFormat("es-SV", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Hoy", "Ayer", "18 de diciembre", or the full date for other years. */
export function formatDay(date: Date, now = new Date()) {
  const key = dayKey.format(date);

  if (key === dayKey.format(now)) return "Hoy";
  // El Salvador has no daylight saving time, so a day is always 24 hours.
  if (key === dayKey.format(new Date(now.getTime() - DAY_MS))) return "Ayer";

  const sameYear = key.slice(0, 4) === dayKey.format(now).slice(0, 4);
  return (sameYear ? dayAndMonth : fullDate).format(date);
}

const SIDES = { left: "lado izquierdo", right: "lado derecho" } as const;

/** "Toyota Corolla 2010, lado izquierdo" */
export function formatCar(car: {
  make?: string;
  model?: string;
  year?: string | number;
  side?: "left" | "right" | "" | null;
}) {
  const name = [car.make, car.model, car.year].filter(Boolean).join(" ");
  return [name, car.side ? SIDES[car.side] : ""].filter(Boolean).join(", ");
}

export function formatQuoteCount(count: number) {
  if (count === 0) return "Aún sin cotizaciones";
  return count === 1 ? "1 cotización" : `${count} cotizaciones`;
}

export type Condition = "like_new" | "good" | "fair";

export const CONDITION_LABELS: Record<Condition, string> = {
  like_new: "Como nueva",
  good: "Buena",
  fair: "Con detalles",
};

/** "$45", or "$45.50" when there are cents. */
export function formatPrice(cents: number) {
  return `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}

const list = new Intl.ListFormat("es", { type: "conjunction" });

/** "Toyota, Nissan y Honda", or "Toyota, Nissan y 3 más" for long lists. */
export function formatNames(names: string[]) {
  return list.format(
    names.length > 3
      ? [...names.slice(0, 2), `${names.length - 2} más`]
      : names,
  );
}

/** "+50371234567" as people write it: "7123-4567". */
export function formatWhatsapp(number: string) {
  const digits = number.slice(-8);
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}
