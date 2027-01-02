"use server";

import { eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { make, municipality, sellerMake, sellerProfile } from "@/db/schema";
import { getSession } from "@/lib/session";
import { sellerProfileSchema } from "@/lib/validations";

type FieldErrors = Partial<
  Record<keyof z.input<typeof sellerProfileSchema>, string[]>
>;

export type SaveProfileResult =
  | { status: "saved" }
  | { status: "signed-out" }
  | { status: "invalid"; errors: FieldErrors };

/** Creates or edits the profile of the signed-in person, never anyone else's. */
export async function saveSellerProfile(
  input: unknown,
): Promise<SaveProfileResult> {
  const session = await getSession();

  if (!session) {
    return { status: "signed-out" };
  }

  const parsed = sellerProfileSchema.safeParse(input);

  if (!parsed.success) {
    return { status: "invalid", errors: z.flattenError(parsed.error).fieldErrors };
  }

  const { makeIds, ...profile } = parsed.data;
  const [makes, municipalities] = await db.batch([
    db.select({ id: make.id }).from(make).where(inArray(make.id, makeIds)),
    db
      .select({ id: municipality.id })
      .from(municipality)
      .where(eq(municipality.id, profile.municipalityId)),
  ]);

  if (makes.length !== makeIds.length || municipalities.length === 0) {
    return {
      status: "invalid",
      errors: {
        ...(makes.length !== makeIds.length && {
          makeIds: ["Elige las marcas de la lista"],
        }),
        ...(municipalities.length === 0 && {
          municipalityId: ["Elige un municipio"],
        }),
      },
    };
  }

  const userId = session.user.id;

  // A batch runs as one transaction, so the makes are never left half replaced.
  await db.batch([
    db
      .insert(sellerProfile)
      .values({ ...profile, userId })
      .onConflictDoUpdate({
        target: sellerProfile.userId,
        set: { ...profile, updatedAt: new Date() },
      }),
    db.delete(sellerMake).where(eq(sellerMake.sellerId, userId)),
    db
      .insert(sellerMake)
      .values(makeIds.map((makeId) => ({ sellerId: userId, makeId }))),
  ]);

  return { status: "saved" };
}
