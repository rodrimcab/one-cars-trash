import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageTitle } from "@/components/page-title";
import {
  PartRequestGrid,
  PartRequestLink,
} from "@/components/part-requests/part-request-link";
import { formatCar, formatDay, formatNames, formatPrice } from "@/lib/format";
import { getPartRequestsToQuote } from "@/lib/part-requests";
import { getMakeOptions } from "@/lib/reference-data";
import { requireSeller } from "@/lib/sellers";

export const metadata: Metadata = { title: "Pedidos por cotizar" };

const MESSAGES: Record<string, string> = {
  enviada: "Cotización enviada. Si la eligen, te escriben por WhatsApp.",
  cambiada: "Guardamos los cambios de tu cotización.",
};

export default function SellPage({ searchParams }: PageProps<"/vender">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-1 px-5 pt-2 pb-16 sm:pt-8">
      <PageTitle>Pedidos por cotizar</PageTitle>
      <Suspense
        fallback={
          <p className="py-2.5 text-muted-foreground">Cargando pedidos…</p>
        }
      >
        <PartRequestsToQuote searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PartRequestsToQuote({
  searchParams,
}: Pick<PageProps<"/vender">, "searchParams">) {
  const seller = await requireSeller("/vender");
  const [{ cotizacion }, makes, requests] = await Promise.all([
    searchParams,
    getMakeOptions(),
    getPartRequestsToQuote(seller.userId),
  ]);
  const message = typeof cotizacion === "string" && MESSAGES[cotizacion];

  return (
    <>
      <p className="flex flex-wrap items-center gap-x-2.5 text-muted-foreground">
        {seller.makes.length === makes.length
          ? "De todas las marcas"
          : `De ${formatNames(seller.makes.map((make) => make.name))}`}
        <Link
          href="/vender/perfil"
          className="flex h-11 items-center rounded-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-primary/40"
        >
          Cambiar
        </Link>
      </p>
      {message && (
        <p role="status" className="pt-1 pb-3 font-medium text-primary">
          {message}
        </p>
      )}
      <div className="pt-1 sm:pt-4">
        {requests.length === 0 ? (
          <p className="max-w-prose text-[1.0625rem] text-muted-foreground">
            Todavía no hay pedidos de tus marcas. Cuando alguien publique uno,
            aparecerá aquí.
          </p>
        ) : (
          <PartRequestGrid>
            {requests.map((request) => (
              <PartRequestLink
                key={request.id}
                href={`/vender/pedidos/${request.id}`}
                part={request.part}
                car={formatCar(request)}
                place={`${request.municipality}, ${request.department}`}
                status={
                  request.quote
                    ? `Cotizaste ${formatPrice(request.quote.priceCents)}`
                    : "Sin cotizar"
                }
                highlighted={request.quote !== null}
                day={formatDay(request.createdAt)}
              />
            ))}
          </PartRequestGrid>
        )}
      </div>
    </>
  );
}
