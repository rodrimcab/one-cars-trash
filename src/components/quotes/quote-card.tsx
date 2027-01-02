import { CONDITION_LABELS, type Condition, formatPrice } from "@/lib/format";

/** How a quote looks everywhere: previews and the buyer's list. */
export function QuoteCard({
  priceCents,
  condition,
  seller,
  place,
  note,
  children,
}: {
  priceCents: number;
  /** Null only in previews, before it is chosen. */
  condition: Condition | null;
  seller: string;
  place: string;
  note?: string | null;
  /** What the buyer can do with the quote. */
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[1.25rem] bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-3xl leading-tight font-bold tracking-[-0.035em]">
          {formatPrice(priceCents)}
        </p>
        <p className="rounded-full bg-muted px-3 py-1 text-[0.9375rem] font-medium">
          {condition ? CONDITION_LABELS[condition] : "Estado"}
        </p>
      </div>
      <div>
        <p className="font-semibold wrap-anywhere">{seller}</p>
        <p className="text-muted-foreground">{place}</p>
      </div>
      {note && (
        <p className="text-[0.9375rem] wrap-anywhere whitespace-pre-line">
          {note}
        </p>
      )}
      {children}
    </div>
  );
}
