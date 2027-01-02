import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageTitle } from "@/components/page-title";
import { PartRequestCard } from "@/components/part-requests/part-request-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatCar, formatDay, formatQuoteCount } from "@/lib/format";
import { setPartRequestStatus } from "@/lib/part-request-actions";
import { getBuyerPartRequest } from "@/lib/part-requests";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Tu pedido" };

export default function PartRequestPage(props: PageProps<"/pedidos/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 pt-4 pb-10 sm:pt-12">
      <Suspense
        fallback={<p className="text-muted-foreground">Cargando pedido…</p>}
      >
        <PartRequestDetail {...props} />
      </Suspense>
    </main>
  );
}

async function PartRequestDetail({
  params,
  searchParams,
}: PageProps<"/pedidos/[id]">) {
  const [{ id }, { publicado }] = await Promise.all([params, searchParams]);
  const user = await requireUser(`/pedidos/${id}`);
  const request = await getBuyerPartRequest(id, user.id);

  if (!request) {
    notFound();
  }

  const isOpen = request.status === "open";
  const justPublished = publicado === "1" && isOpen;

  return (
    <>
      <div className="flex flex-col gap-4">
        {justPublished && (
          <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check aria-hidden className="size-7.5" strokeWidth={2.6} />
          </span>
        )}
        <PageTitle>
          {justPublished
            ? "Tu pedido ya está publicado"
            : isOpen
              ? "Tu pedido"
              : "Pedido cerrado"}
        </PageTitle>
        <p className="text-[1.0625rem] text-pretty text-muted-foreground">
          {isOpen
            ? `Pueden verlo los vendedores que manejan ${request.make}. Las cotizaciones aparecerán en este pedido.`
            : "Los vendedores ya no pueden verlo ni enviarte cotizaciones."}
        </p>
      </div>

      <PartRequestCard
        part={request.part}
        car={formatCar(request)}
        place={`${request.municipality}, ${request.department}`}
        note={request.note}
        footer={
          <div className="flex justify-between gap-3">
            <span className="font-medium">
              {formatQuoteCount(request.quoteCount)}
            </span>
            <span className="text-muted-foreground">
              {formatDay(request.createdAt)}
            </span>
          </div>
        }
      />

      <div className="mt-auto flex flex-col gap-2.5 sm:mt-0">
        <Link href="/pedidos" className={buttonVariants({ size: "lg" })}>
          Ver mis pedidos
        </Link>
        <Link
          href="/pedir"
          className={buttonVariants({ size: "lg", variant: "secondary" })}
        >
          Pedir otra pieza
        </Link>
        <form action={setPartRequestStatus} className="flex justify-center">
          <input type="hidden" name="id" value={request.id} />
          <input
            type="hidden"
            name="status"
            value={isOpen ? "closed" : "open"}
          />
          <Button type="submit" variant="ghost">
            {isOpen ? "Ya no la necesito, cerrar pedido" : "Abrir de nuevo"}
          </Button>
        </form>
      </div>
    </>
  );
}
