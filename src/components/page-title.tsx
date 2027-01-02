import { cn } from "@/lib/utils";

export function PageTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      className={cn(
        "text-[1.9375rem] leading-[1.1] font-bold tracking-[-0.035em] text-balance sm:text-[2.5rem]",
        className,
      )}
      {...props}
    />
  );
}
