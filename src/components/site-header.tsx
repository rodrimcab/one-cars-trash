import Link from "next/link";
import { Suspense } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { signOut } from "@/lib/auth-actions";
import { getSession } from "@/lib/session";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 w-full max-w-2xl items-center justify-between gap-4 px-4">
        <Link href="/" className="font-semibold tracking-tight">
          one-cars-trash
        </Link>
        <Suspense fallback={null}>
          <SessionControls />
        </Suspense>
      </div>
    </header>
  );
}

async function SessionControls() {
  const session = await getSession();

  if (!session) {
    return (
      <Link href="/ingresar" className={buttonVariants({ className: "h-11 px-4" })}>
        Ingresar
      </Link>
    );
  }

  return (
    <form action={signOut} className="flex min-w-0 items-center gap-3">
      <span className="truncate text-sm text-muted-foreground">
        {session.user.name}
      </span>
      <Button type="submit" variant="outline" className="h-11 px-4">
        Salir
      </Button>
    </form>
  );
}
