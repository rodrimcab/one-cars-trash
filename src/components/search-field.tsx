import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

/** Large text field with a search icon. Takes any native input prop. */
export function SearchField({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <div className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-4 size-5.5 -translate-y-1/2"
      />
      <input
        type="text"
        autoComplete="off"
        className={cn(
          "h-14 w-full rounded-lg border-[1.5px] border-foreground bg-card pr-4 pl-12.5 text-lg font-medium outline-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-primary/40 aria-invalid:border-destructive",
          className,
        )}
        {...props}
      />
    </div>
  );
}
