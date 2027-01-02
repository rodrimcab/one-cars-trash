import { cn } from "@/lib/utils";

/** How a part request looks everywhere: preview, list and detail. */
export function PartRequestCard({
  part,
  car,
  place,
  note,
  footer,
  className,
}: {
  part: string;
  car: string;
  place?: string;
  note?: string | null;
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col rounded-[1.25rem] bg-card p-5", className)}>
      <p className="text-xl leading-snug font-semibold tracking-[-0.02em] wrap-anywhere">
        {part}
      </p>
      <p className="mt-0.5 wrap-anywhere text-muted-foreground">{car}</p>
      {place && <p className="text-muted-foreground">{place}</p>}
      {note && (
        <p className="mt-3 text-[0.9375rem] wrap-anywhere whitespace-pre-line">
          {note}
        </p>
      )}
      {footer && (
        <div className="mt-auto pt-4 text-[0.9375rem]">
          <div className="border-t border-border pt-3.5">{footer}</div>
        </div>
      )}
    </div>
  );
}
