import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageTitle } from "@/components/page-title";
import { PartRequestCard } from "@/components/part-requests/part-request-card";
import { buttonVariants } from "@/components/ui/button";
import { formatCar, formatDay, formatQuoteCount } from "@/lib/format";
import { getBuyerPartRequests } from "@/lib/part-requests";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";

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
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {requests.map((request) => (
        <li key={request.id}>
          <Link
            href={`/pedidos/${request.id}`}
            className="block h-full rounded-[1.25rem] outline-none focus-visible:ring-3 focus-visible:ring-primary/40"
          >
            <PartRequestCard
              className="h-full transition-shadow hover:shadow-md"
              part={request.part}
              car={formatCar(request)}
              footer={
                <div className="flex justify-between gap-3">
                  <span
                    className={cn(
                      "font-semibold",
                      request.status === "open" && request.quoteCount > 0
                        ? "text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    {request.status === "closed"
                      ? "Cerrado"
                      : formatQuoteCount(request.quoteCount)}
                  </span>
                  <span className="text-muted-foreground">
                    {formatDay(request.createdAt)}
                  </span>
                </div>
              }
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
