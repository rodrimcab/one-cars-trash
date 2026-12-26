import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/lib/auth-actions";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Ingresar" };

export default function SignInPage({ searchParams }: PageProps<"/ingresar">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-4 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Ingresar</h1>
        <p className="text-muted-foreground">
          Usa tu cuenta de Google para pedir repuestos o cotizar.
        </p>
      </div>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
        <SignInError searchParams={searchParams} />
      </Suspense>
      <form action={signInWithGoogle}>
        <Button type="submit" className="h-12 w-full text-base">
          Continuar con Google
        </Button>
      </form>
    </main>
  );
}

async function RedirectIfSignedIn() {
  if (await getSession()) {
    redirect("/");
  }

  return null;
}

async function SignInError({
  searchParams,
}: Pick<PageProps<"/ingresar">, "searchParams">) {
  const { error } = await searchParams;

  if (!error) {
    return null;
  }

  return (
    <p role="alert" className="text-sm text-destructive">
      No pudimos completar el ingreso. Intenta de nuevo.
    </p>
  );
}
