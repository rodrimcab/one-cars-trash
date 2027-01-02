import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="-ml-1 flex h-11 items-center gap-1 self-start rounded-sm pr-2 text-[0.9375rem] font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-primary/40"
    >
      <ChevronLeft aria-hidden className="size-5" />
      {children}
    </Link>
  );
}
