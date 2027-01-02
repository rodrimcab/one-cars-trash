import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageTitle } from "@/components/page-title";
import {
  PartRequestGrid,
  PartRequestLink,
} from "@/components/part-requests/part-request-link";
import { buttonVariants } from "@/components/ui/button";
import { formatCar, formatDay, formatQuoteCount } from "@/lib/format";
import { getBuyerPartRequests } from "@/lib/part-requests";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Mis pedidos" };

export default function PartRequestsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-5 pt-2 pb-16 sm:gap-8 sm:pt-8">
      <div className="flex items-center justify-between gap-4">
        <PageTitle>Mis pedidos</PageTitle>
        <Link href="/pedir" className={buttonVariants()}>
          Pedir pieza
        </Link>
      </div>
      <Suspense
        fallback={<p className="text-muted-foreground">Cargando pedidos…</p>}
      >
        <PartRequestList />
      </Suspense>
    </main>
  );
}

async function PartRequestList() {
  const user = await requireUser("/pedidos");
  const requests = await getBuyerPartRequests(user.id);

  if (requests.length === 0) {
    return (
      <p className="max-w-prose text-[1.0625rem] text-muted-foreground">
        Todavía no has pedido ninguna pieza. Cuando publiques un pedido, aquí
        verás las cotizaciones.
      </p>
    );
  }

  return (
    <PartRequestGrid>
      {requests.map((request) => (
        <PartRequestLink
          key={request.id}
          href={`/pedidos/${request.id}`}
          part={request.part}
          car={formatCar(request)}
          status={
            request.status === "closed"
              ? "Cerrado"
              : formatQuoteCount(request.quoteCount)
          }
          highlighted={request.status === "open" && request.quoteCount > 0}
          day={formatDay(request.createdAt)}
        />
      ))}
    </PartRequestGrid>
  );
}
