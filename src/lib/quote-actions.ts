"use server";

import { z } from "zod";

import { db } from "@/db";
import { quote } from "@/db/schema";
import { getPartRequestToQuote } from "@/lib/part-requests";
import { getSession } from "@/lib/session";
import { quoteSchema } from "@/lib/validations";

type FieldErrors = Partial<Record<keyof z.input<typeof quoteSchema>, string[]>>;

export type SendQuoteResult =
  | { status: "sent" | "changed" }
  | { status: "signed-out" }
  /** Closed, their own, for a make they do not handle, or they have no profile. */
  | { status: "unavailable" }
  | { status: "invalid"; errors: FieldErrors };

/** Sends the seller's quote for a part request, or edits the one they sent. */
export async function sendQuote(input: unknown): Promise<SendQuoteResult> {
  const session = await getSession();

  if (!session) {
    return { status: "signed-out" };
  }

  const parsed = quoteSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "invalid", errors: z.flattenError(parsed.error).fieldErrors };
  }

  const { partRequestId, ...values } = parsed.data;
  const sellerId = session.user.id;

  // The permission check: it only finds part requests this seller can quote,
  // and none for people without a profile, because they handle no makes.
  const request = await getPartRequestToQuote(partRequestId, sellerId);

  if (!request) {
    return { status: "unavailable" };
  }

  await db
    .insert(quote)
    .values({ ...values, partRequestId, sellerId })
    .onConflictDoUpdate({
      target: [quote.partRequestId, quote.sellerId],
      set: { ...values, updatedAt: new Date() },
    });

  return { status: request.quote ? "changed" : "sent" };
}
