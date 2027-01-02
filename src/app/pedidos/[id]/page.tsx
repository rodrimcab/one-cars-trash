import { Check, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AutoRefresh } from "@/components/auto-refresh";
import { BackLink } from "@/components/back-link";
import { PageTitle } from "@/components/page-title";
import { PartRequestCard } from "@/components/part-requests/part-request-card";
import { QuoteCard } from "@/components/quotes/quote-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatCar, formatDay, formatQuoteCount } from "@/lib/format";
import { setPartRequestStatus } from "@/lib/part-request-actions";
import { getBuyerPartRequest, type PartRequestSummary } from "@/lib/part-requests";
import { getQuotesForBuyer } from "@/lib/quotes";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { quoteWhatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Tu pedido" };

export default function PartRequestPage(props: PageProps<"/pedidos/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5">
      <Suspense
        fallback={
          <p className="py-4 text-muted-foreground">Cargando pedido…</p>
        }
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

  const quotes = await getQuotesForBuyer(request.id, user.id);

  return (
    <>
      {request.status === "open" && <AutoRefresh />}
      {quotes.length > 0 ? (
        <WithQuotes request={request} quotes={quotes} />
      ) : (
        <WithoutQuotes request={request} justPublished={publicado === "1"} />
      )}
    </>
  );
}

function WithQuotes({
  request,
  quotes,
}: {
  request: PartRequestSummary;
  quotes: Awaited<ReturnType<typeof getQuotesForBuyer>>;
}) {
  const isOpen = request.status === "open";

  return (
    <div className="flex flex-col gap-3 pb-10 sm:pt-4 sm:pb-16">
      <BackLink href="/pedidos">Mis pedidos</BackLink>
      <div className="grid gap-x-16 gap-y-4.5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <div className="flex flex-col gap-2">
          <PageTitle aria-live="polite">
            {isOpen ? formatQuoteCount(quotes.length) : "Pedido cerrado"}
          </PageTitle>
          <p className="text-[1.0625rem] text-pretty text-muted-foreground">
            {isOpen
              ? `${quotes.length > 1 ? "De menor a mayor precio. " : ""}Las nuevas aparecen aquí solas.`
              : "Ya no recibes cotizaciones, pero puedes escribir a quienes te cotizaron."}
          </p>
        </div>

        <section className="flex flex-col gap-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-2">
          <h2 className="sr-only text-[0.9375rem] font-semibold lg:not-sr-only">
            Tu pedido
          </h2>
          <PartRequestCard
            part={request.part}
            car={formatCar(request)}
            place={`${request.municipality}, ${request.department}`}
            note={request.note}
          />
          <StatusForm request={request} className="hidden lg:flex" />
        </section>

        <ul className="flex flex-col gap-3">
          {quotes.map((quote) => (
            <li key={quote.id}>
              <QuoteCard
                priceCents={quote.priceCents}
                condition={quote.condition}
                seller={quote.seller}
                place={`${quote.municipality}, ${quote.department}`}
                note={quote.note}
              >
                <a
                  href={quoteWhatsappUrl(
                    quote.whatsapp,
                    request,
                    quote.priceCents,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ size: "lg", variant: "secondary" })}
                >
                  <MessageCircle aria-hidden />
                  <span>
                    Escribir por WhatsApp
                    <span className="sr-only"> a {quote.seller}</span>
                  </span>
                </a>
              </QuoteCard>
            </li>
          ))}
        </ul>
      </div>
      <StatusForm request={request} className="flex lg:hidden" />
    </div>
  );
}

function WithoutQuotes({
  request,
  justPublished: cameFromForm,
}: {
  request: PartRequestSummary;
  justPublished: boolean;
}) {
  const isOpen = request.status === "open";
  const justPublished = cameFromForm && isOpen;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 pt-4 pb-10 sm:pt-12">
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
            <span className="font-medium">{formatQuoteCount(0)}</span>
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
        <StatusForm request={request} className="flex" />
      </div>
    </div>
  );
}

function StatusForm({
  request,
  className,
}: {
  request: PartRequestSummary;
  className: string;
}) {
  const isOpen = request.status === "open";

  return (
    <form
      action={setPartRequestStatus}
      className={cn("justify-center", className)}
    >
      <input type="hidden" name="id" value={request.id} />
      <input type="hidden" name="status" value={isOpen ? "closed" : "open"} />
      <Button type="submit" variant="ghost">
        {isOpen ? "Ya no la necesito, cerrar pedido" : "Abrir de nuevo"}
      </Button>
    </form>
  );
}
