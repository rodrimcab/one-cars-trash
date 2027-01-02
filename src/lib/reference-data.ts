import "server-only";

import { eq } from "drizzle-orm";
import { cacheLife } from "next/cache";

import { db } from "@/db";
import { department, make, model, municipality } from "@/db/schema";
import type { SearchOption } from "@/lib/search";

/** The pilot market, listed first. */
const PILOT_DEPARTMENT_ID = "santa-ana";

// Sorted here because the database orders by byte: "BYD" before "Bestune".
const { compare } = new Intl.Collator("es", { numeric: true });

// These lists only change through migrations.

export async function getMakeOptions(): Promise<SearchOption[]> {
  "use cache";
  cacheLife("days");

  const rows = await db.select({ value: make.id, label: make.name }).from(make);

  return rows.sort((a, b) => compare(a.label, b.label));
}

export async function getMunicipalityOptions(): Promise<SearchOption[]> {
  "use cache";
  cacheLife("days");

  const rows = await db
    .select({
      value: municipality.id,
      label: municipality.name,
      hint: department.name,
      departmentId: municipality.departmentId,
    })
    .from(municipality)
    .innerJoin(department, eq(municipality.departmentId, department.id));

  const rank = (row: (typeof rows)[number]) =>
    row.departmentId === PILOT_DEPARTMENT_ID ? 0 : 1;

  return rows
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        compare(a.hint, b.hint) ||
        compare(a.label, b.label),
    )
    .map(({ value, label, hint }) => ({ value, label, hint }));
}

export async function getModelNames(makeId: string): Promise<string[]> {
  "use cache";
  cacheLife("days");

  const rows = await db
    .select({ name: model.name })
    .from(model)
    .where(eq(model.makeId, makeId));

  return rows.map((row) => row.name).sort(compare);
}
