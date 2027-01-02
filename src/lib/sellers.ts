import "server-only";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";

import { db } from "@/db";
import { sellerProfile } from "@/db/schema";
import { byCommonMake } from "@/lib/common-makes";
import { requireUser } from "@/lib/session";

/** Null when the person has not set up a profile, so they are not a seller. */
export const getSeller = cache(async (userId: string) => {
  // Leaves the WhatsApp number out on purpose: pages for sellers do not need it.
  const profile = await db.query.sellerProfile.findFirst({
    columns: { userId: true, businessName: true },
    where: eq(sellerProfile.userId, userId),
    with: {
      municipality: {
        columns: { name: true },
        with: { department: { columns: { name: true } } },
      },
      makes: {
        columns: {},
        with: { make: { columns: { id: true, name: true } } },
      },
    },
  });

  if (!profile) return null;

  return {
    ...profile,
    makes: profile.makes
      .map(({ make }) => make)
      .sort(
        (a, b) =>
          byCommonMake(a.id, b.id) || a.name.localeCompare(b.name, "es"),
      ),
  };
});

/**
 * Use in every page, server action and route handler for sellers. Signed-out
 * visitors go to sign in, and people without a profile go to create one.
 */
export async function requireSeller(returnPath = "/vender") {
  const user = await requireUser(returnPath);
  const seller = await getSeller(user.id);

  if (!seller) {
    redirect("/vender/perfil");
  }

  return seller;
}

/** The profile as its owner edits it. It holds their number: never show it to others. */
export async function getOwnSellerProfile(userId: string) {
  const profile = await db.query.sellerProfile.findFirst({
    columns: { businessName: true, whatsapp: true, municipalityId: true },
    where: eq(sellerProfile.userId, userId),
    with: { makes: { columns: { makeId: true } } },
  });

  if (!profile) return null;

  const { makes, ...rest } = profile;
  return { ...rest, makeIds: makes.map(({ makeId }) => makeId) };
}
