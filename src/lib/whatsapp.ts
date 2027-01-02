import { formatCar, formatPrice } from "@/lib/format";

/** Opens a chat with the seller, with the message already written. */
export function quoteWhatsappUrl(
  /** International format: "+50371234567". */
  number: string,
  request: { part: string } & Parameters<typeof formatCar>[0],
  priceCents: number,
) {
  const message = `Hola, vi tu cotización en one-cars-trash: ${request.part} para ${formatCar(request)}, a ${formatPrice(priceCents)}. ¿Todavía está disponible?`;

  return `https://wa.me/${number.replace("+", "")}?text=${encodeURIComponent(message)}`;
}
