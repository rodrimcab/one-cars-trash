import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db";
import {
  department,
  municipality,
  partRequest,
  quote,
  sellerProfile,
} from "@/db/schema";

/**
 * Quotes of a part request, lowest price first. This is the only query that
 * gives a seller's number to someone else, so it must always check the buyer.
 */
export function getQuotesForBuyer(partRequestId: string, buyerId: string) {
  return db
    .select({
      id: quote.id,
      priceCents: quote.priceCents,
      condition: quote.condition,
      note: quote.note,
      seller: sellerProfile.businessName,
      whatsapp: sellerProfile.whatsapp,
      municipality: municipality.name,
      department: department.name,
    })
    .from(quote)
    .innerJoin(partRequest, eq(quote.partRequestId, partRequest.id))
    .innerJoin(sellerProfile, eq(quote.sellerId, sellerProfile.userId))
    .innerJoin(municipality, eq(sellerProfile.municipalityId, municipality.id))
    .innerJoin(department, eq(municipality.departmentId, department.id))
    .where(
      and(eq(partRequest.id, partRequestId), eq(partRequest.buyerId, buyerId)),
    )
    .orderBy(asc(quote.priceCents), asc(quote.createdAt))
    .limit(100);
}
