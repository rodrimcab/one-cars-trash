// Commas are rejected because "1,200" and "45,50" mean different things.
const PRICE = /^\$?\s*(\d{1,5})(?:\.(\d{1,2}))?$/;

/** Cents from dollars such as "45" or "$45.50", or null when it is not a price. */
export function parsePriceCents(text: string) {
  const match = PRICE.exec(text.trim());
  if (!match) return null;

  const [, dollars, cents = ""] = match;
  return Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
}
