import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";

import { PageTitle } from "@/components/page-title";
import { PartRequestForm } from "@/components/part-requests/part-request-form";
import { getMakeOptions, getMunicipalityOptions } from "@/lib/reference-data";
import { OLDEST_YEAR } from "@/lib/validations";

export const metadata: Metadata = { title: "Pedir una pieza" };

export default function NewPartRequestPage({
  searchParams,
}: PageProps<"/pedir">) {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 pt-2 sm:pt-8 sm:pb-16">
      <Suspense fallback={<PageTitle>¿Qué pieza necesitas?</PageTitle>}>
        <FormLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function FormLoader({
  searchParams,
}: Pick<PageProps<"/pedir">, "searchParams">) {
  const { pieza } = await searchParams;
  const [makes, municipalities] = await Promise.all([
    getMakeOptions(),
    getMunicipalityOptions(),
  ]);

  // The current year has to be read per request, not stored in the static page.
  await io();
  const newest = new Date().getFullYear() + 1;
  const years = Array.from({ length: newest - OLDEST_YEAR + 1 }, (_, i) =>
    String(newest - i),
  );

  return (
    <PartRequestForm
      initialPart={typeof pieza === "string" ? pieza.slice(0, 80) : ""}
      makes={makes}
      municipalities={municipalities}
      years={years}
    />
  );
}
