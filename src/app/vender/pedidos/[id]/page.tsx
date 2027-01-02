import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BackLink } from "@/components/back-link";
import { PartRequestCard } from "@/components/part-requests/part-request-card";
import { QuoteForm } from "@/components/quotes/quote-form";
import { formatCar, formatPrice } from "@/lib/format";
import { getPartRequestToQuote } from "@/lib/part-requests";
import { requireSeller } from "@/lib/sellers";

export const metadata: Metadata = { title: "Cotizar" };

export default function QuotePage({ params }: PageProps<"/vender/pedidos/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3 px-5 sm:pt-4 sm:pb-16">
      <BackLink href="/vender">Pedidos por cotizar</BackLink>
      <Suspense
        fallback={<p className="text-muted-foreground">Cargando pedido…</p>}
      >
        <FormLoader params={params} />
      </Suspense>
    </main>
  );
}

async function FormLoader({
  params,
}: Pick<PageProps<"/vender/pedidos/[id]">, "params">) {
  const { id } = await params;
  const seller = await requireSeller(`/vender/pedidos/${id}`);
  const request = await getPartRequestToQuote(id, seller.userId);

  if (!request) {
    notFound();
  }

  const { quote } = request;

  return (
    <QuoteForm
      partRequestId={request.id}
      editing={quote !== null}
      initialValues={{
        priceCents: quote ? formatPrice(quote.priceCents).slice(1) : "",
        condition: quote?.condition ?? "",
        note: quote?.note ?? "",
      }}
      seller={{
        name: seller.businessName,
        place: `${seller.municipality.name}, ${seller.municipality.department.name}`,
      }}
    >
      <PartRequestCard
        part={request.part}
        car={formatCar(request)}
        place={`${request.municipality}, ${request.department}`}
        note={request.note}
      />
    </QuoteForm>
  );
}
