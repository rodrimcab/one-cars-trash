import { z } from "zod";

import { condition, partRequestStatus, side } from "@/db/schema/marketplace";

// Error messages are in Spanish because users see them.

export const OLDEST_YEAR = 1950;

const text = (min: number, max: number, error: string) =>
  z
    .string(error)
    .trim()
    .min(min, error)
    .max(max, `Usa ${max} caracteres o menos`);

const emptyToNull = (value: unknown) =>
  value === undefined || (typeof value === "string" && value.trim() === "")
    ? null
    : value;

const note = z.preprocess(
  emptyToNull,
  z.string().trim().max(500, "Usa 500 caracteres o menos").nullable(),
);

const municipalityId = text(1, 100, "Elige un municipio");
const makeId = text(1, 50, "Elige una marca");

// Accepts "7123-4567", "+503 7123 4567" and similar; returns "+50371234567".
const whatsapp = z
  .string("Escribe tu número de WhatsApp")
  .transform((value) => value.replace(/[\s().-]/g, ""))
  .pipe(
    z
      .string()
      .regex(/^(?:\+?503)?[267]\d{7}$/, "Escribe un número válido de 8 dígitos"),
  )
  .transform((value) => `+503${value.slice(-8)}`);

// Accepts dollars such as "45" or "$45.50"; returns cents. Commas are rejected
// because "1,200" and "45,50" mean different things.
const priceCents = z
  .string("Escribe el precio")
  .trim()
  .regex(/^\$?\s*\d{1,5}(?:\.\d{1,2})?$/, "Escribe un precio como 45 o 45.50")
  .transform((value) => {
    const [dollars, cents = ""] = value.replace(/[$\s]/g, "").split(".");
    return Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
  })
  .refine((cents) => cents > 0, "El precio debe ser mayor que cero");

const year = z
  .string("Elige un año")
  .trim()
  .regex(/^\d{4}$/, "Elige un año válido")
  .transform(Number)
  .refine(
    // Next year's models are sold before the year starts.
    (value) => value >= OLDEST_YEAR && value <= new Date().getFullYear() + 1,
    "Elige un año válido",
  );

export const sellerProfileSchema = z.object({
  businessName: text(2, 80, "Escribe el nombre de tu negocio"),
  whatsapp,
  municipalityId,
  makeIds: z
    .array(makeId, "Elige al menos una marca")
    .min(1, "Elige al menos una marca")
    .max(200)
    .transform((ids) => [...new Set(ids)]),
});

export const partRequestSchema = z.object({
  part: text(2, 80, "Escribe qué pieza buscas"),
  makeId,
  model: text(1, 60, "Escribe el modelo"),
  year,
  side: z.preprocess(
    emptyToNull,
    z.enum(side.enumValues, "Elige un lado válido").nullable(),
  ),
  municipalityId,
  note,
});

export const partRequestStatusSchema = z.object({
  id: z.uuid("Pedido no válido"),
  status: z.enum(partRequestStatus.enumValues),
});

export const quoteSchema = z.object({
  partRequestId: z.uuid("Pedido no válido"),
  priceCents,
  condition: z.enum(condition.enumValues, "Elige el estado de la pieza"),
  note,
});
