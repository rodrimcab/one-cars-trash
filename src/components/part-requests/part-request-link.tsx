import Link from "next/link";

import { PartRequestCard } from "@/components/part-requests/part-request-card";
import { cn } from "@/lib/utils";

/** Grid of part requests that open when tapped. Holds `PartRequestLink`s. */
export function PartRequestGrid({ children }: { children: React.ReactNode }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {children}
    </ul>
  );
}

export function PartRequestLink({
  href,
  part,
  car,
  place,
  status,
  highlighted,
  day,
}: {
  href: string;
  part: string;
  car: string;
  place?: string;
  status: string;
  /** Shows the status as good news. */
  highlighted: boolean;
  day: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="block h-full rounded-[1.25rem] outline-none focus-visible:ring-3 focus-visible:ring-primary/40"
      >
        <PartRequestCard
          className="h-full transition-shadow hover:shadow-md"
          part={part}
          car={car}
          place={place}
          footer={
            <div className="flex justify-between gap-3">
              <span
                className={cn(
                  "font-semibold",
                  highlighted ? "text-primary" : "text-muted-foreground",
                )}
              >
                {status}
              </span>
              <span className="text-muted-foreground">{day}</span>
            </div>
          }
        />
      </Link>
    </li>
  );
}
