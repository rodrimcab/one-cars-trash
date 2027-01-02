"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { make, municipality, partRequest } from "@/db/schema";
import { getSession, requireUser } from "@/lib/session";
import { partRequestSchema, partRequestStatusSchema } from "@/lib/validations";

type FieldErrors = Partial<
  Record<keyof z.input<typeof partRequestSchema>, string[]>
>;

export type PublishResult =
  | { status: "published"; id: string }
  | { status: "signed-out" }
  | { status: "invalid"; errors: FieldErrors };

export async function publishPartRequest(
  input: unknown,
): Promise<PublishResult> {
  const parsed = partRequestSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "invalid", errors: z.flattenError(parsed.error).fieldErrors };
  }

  // Validation comes first so nobody signs in only to find a missing field.
  const session = await getSession();

  if (!session) {
    return { status: "signed-out" };
  }

  const { makeId, municipalityId } = parsed.data;
  const [makes, municipalities] = await db.batch([
    db.select({ id: make.id }).from(make).where(eq(make.id, makeId)),
    db
      .select({ id: municipality.id })
      .from(municipality)
      .where(eq(municipality.id, municipalityId)),
  ]);

  if (makes.length === 0 || municipalities.length === 0) {
    return {
      status: "invalid",
      errors: {
        ...(makes.length === 0 && { makeId: ["Elige una marca"] }),
        ...(municipalities.length === 0 && {
          municipalityId: ["Elige un municipio"],
        }),
      },
    };
  }

  const [created] = await db
    .insert(partRequest)
    .values({ ...parsed.data, buyerId: session.user.id })
    .returning({ id: partRequest.id });

  return { status: "published", id: created.id };
}

export async function setPartRequestStatus(formData: FormData) {
  const user = await requireUser("/pedidos");
  const { id, status } = partRequestStatusSchema.parse(
    Object.fromEntries(formData),
  );

  // The buyer condition is the permission check.
  await db
    .update(partRequest)
    .set({ status })
    .where(and(eq(partRequest.id, id), eq(partRequest.buyerId, user.id)));

  refresh();
}
