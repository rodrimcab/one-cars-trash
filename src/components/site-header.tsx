import Link from "next/link";
import { Suspense } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { signOut } from "@/lib/auth-actions";
import { getSession } from "@/lib/session";

const navItem = "h-11 px-2 text-[0.9375rem] sm:px-3";

export function SiteHeader() {
  return (
    <header className="mx-auto flex h-16 w-full max-w-5xl shrink-0 items-center justify-between gap-2 px-5">
      <Link
        href="/"
        className="flex h-11 items-center rounded-sm text-lg font-bold tracking-tight"
      >
        one-cars-trash
      </Link>
      <nav aria-label="Principal" className="-mr-2 flex items-center sm:-mr-3">
        <Link
          href="/pedidos"
          className={buttonVariants({ variant: "ghost", className: navItem })}
        >
          Mis pedidos
        </Link>
        <Suspense fallback={null}>
          <SessionControls />
        </Suspense>
      </nav>
    </header>
  );
}

async function SessionControls() {
  if (!(await getSession())) {
    return (
      <Link
        href="/ingresar"
        className={buttonVariants({ variant: "ghost", className: navItem })}
      >
        Ingresar
      </Link>
    );
  }

  return (
    <form action={signOut}>
      <Button type="submit" variant="ghost" className={navItem}>
        Salir
      </Button>
    </form>
  );
}
