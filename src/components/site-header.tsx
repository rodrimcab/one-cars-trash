import Link from "next/link";
import { Suspense } from "react";

import { AccountMenu } from "@/components/account-menu";
import { NavLink } from "@/components/nav-link";
import { buttonVariants } from "@/components/ui/button";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/utils";

// Tight on phones, so everything fits on a 360px screen.
const navItem = cn(
  buttonVariants({ variant: "ghost" }),
  "px-1.25 text-[0.9375rem] aria-[current=page]:font-bold sm:px-3",
);

export function SiteHeader() {
  return (
    <header className="mx-auto flex h-16 w-full max-w-5xl shrink-0 items-center justify-between gap-1 px-5">
      <Link
        href="/"
        className="flex h-11 items-center rounded-sm text-lg font-bold tracking-tight whitespace-nowrap"
      >
        one-cars-trash
      </Link>
      <nav aria-label="Principal" className="-mr-2.5 flex items-center">
        <Suspense
          fallback={
            <Link href="/vender" className={navItem}>
              Vender
            </Link>
          }
        >
          <SessionLinks />
        </Suspense>
      </nav>
    </header>
  );
}

async function SessionLinks() {
  const session = await getSession();

  return (
    <>
      {session && (
        <NavLink href="/pedidos" className={navItem}>
          Mis pedidos
        </NavLink>
      )}
      <NavLink href="/vender" className={navItem}>
        Vender
      </NavLink>
      {session ? (
        <AccountMenu />
      ) : (
        <NavLink href="/ingresar" className={navItem}>
          Ingresar
        </NavLink>
      )}
    </>
  );
}
