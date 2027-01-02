"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Header link that stands out while the person is in its section. */
export function NavLink({
  href,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  const pathname = usePathname();
  const current = pathname === href || pathname.startsWith(`${href}/`);

  return <Link href={href} aria-current={current ? "page" : undefined} {...props} />;
}
