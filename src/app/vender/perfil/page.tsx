import type { Metadata } from "next";
import { Suspense } from "react";

import { PageTitle } from "@/components/page-title";
import { SellerProfileForm } from "@/components/sellers/seller-profile-form";
import { byCommonMake } from "@/lib/common-makes";
import { formatWhatsapp } from "@/lib/format";
import { getMakeOptions, getMunicipalityOptions } from "@/lib/reference-data";
import { getOwnSellerProfile } from "@/lib/sellers";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Tu perfil de vendedor" };

export default function SellerProfilePage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 pt-2 sm:pt-8 sm:pb-16">
      <Suspense fallback={<PageTitle>Tu perfil de vendedor</PageTitle>}>
        <FormLoader />
      </Suspense>
    </main>
  );
}

async function FormLoader() {
  const user = await requireUser("/vender/perfil");
  const [profile, makes, municipalities] = await Promise.all([
    getOwnSellerProfile(user.id),
    getMakeOptions(),
    getMunicipalityOptions(),
  ]);

  return (
    <SellerProfileForm
      initialValues={
        profile
          ? { ...profile, whatsapp: formatWhatsapp(profile.whatsapp) }
          : { businessName: "", whatsapp: "", municipalityId: "", makeIds: [] }
      }
      makes={makes.toSorted((a, b) => byCommonMake(a.value, b.value))}
      municipalities={municipalities}
    />
  );
}
