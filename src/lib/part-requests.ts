import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { department, make, municipality, partRequest, quote } from "@/db/schema";

const summary = {
  id: partRequest.id,
  part: partRequest.part,
  make: make.name,
  model: partRequest.model,
  year: partRequest.year,
  side: partRequest.side,
  municipality: municipality.name,
  department: department.name,
  note: partRequest.note,
  status: partRequest.status,
  createdAt: partRequest.createdAt,
  quoteCount: db.$count(quote, eq(quote.partRequestId, partRequest.id)),
};

const selectSummaries = () =>
  db
    .select(summary)
    .from(partRequest)
    .innerJoin(make, eq(partRequest.makeId, make.id))
    .innerJoin(municipality, eq(partRequest.municipalityId, municipality.id))
    .innerJoin(department, eq(municipality.departmentId, department.id));

export type PartRequestSummary = Awaited<
  ReturnType<typeof getBuyerPartRequests>
>[number];

export function getBuyerPartRequests(buyerId: string) {
  return selectSummaries()
    .where(eq(partRequest.buyerId, buyerId))
    .orderBy(desc(partRequest.createdAt))
    .limit(100);
}

/** Null when it does not exist or belongs to someone else. */
export async function getBuyerPartRequest(id: string, buyerId: string) {
  if (!z.uuid().safeParse(id).success) {
    return null;
  }

  const [row] = await selectSummaries().where(
    and(eq(partRequest.id, id), eq(partRequest.buyerId, buyerId)),
  );

  return row ?? null;
}
