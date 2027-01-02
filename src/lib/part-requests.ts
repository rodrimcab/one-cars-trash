import "server-only";

import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import {
  department,
  make,
  municipality,
  partRequest,
  quote,
  sellerMake,
} from "@/db/schema";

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

/** Open part requests for the makes a seller handles, except their own. */
const quotableBy = (sellerId: string) =>
  and(
    eq(partRequest.status, "open"),
    ne(partRequest.buyerId, sellerId),
    inArray(
      partRequest.makeId,
      db
        .select({ makeId: sellerMake.makeId })
        .from(sellerMake)
        .where(eq(sellerMake.sellerId, sellerId)),
    ),
  );

// Never add who the buyer is, or how many quotes there are, to what sellers see.
const selectForSeller = (sellerId: string) =>
  db
    .select({
      id: partRequest.id,
      part: partRequest.part,
      make: make.name,
      model: partRequest.model,
      year: partRequest.year,
      side: partRequest.side,
      municipality: municipality.name,
      department: department.name,
      note: partRequest.note,
      createdAt: partRequest.createdAt,
      // The seller's own quote, or null.
      quote: {
        priceCents: quote.priceCents,
        condition: quote.condition,
        note: quote.note,
      },
    })
    .from(partRequest)
    .innerJoin(make, eq(partRequest.makeId, make.id))
    .innerJoin(municipality, eq(partRequest.municipalityId, municipality.id))
    .innerJoin(department, eq(municipality.departmentId, department.id))
    .leftJoin(
      quote,
      and(eq(quote.partRequestId, partRequest.id), eq(quote.sellerId, sellerId)),
    );

export function getPartRequestsToQuote(sellerId: string) {
  return selectForSeller(sellerId)
    .where(quotableBy(sellerId))
    .orderBy(desc(partRequest.createdAt))
    .limit(100);
}

/** Null when it does not exist or this seller cannot quote it. */
export async function getPartRequestToQuote(id: string, sellerId: string) {
  if (!z.uuid().safeParse(id).success) {
    return null;
  }

  const [row] = await selectForSeller(sellerId).where(
    and(eq(partRequest.id, id), quotableBy(sellerId)),
  );

  return row ?? null;
}
