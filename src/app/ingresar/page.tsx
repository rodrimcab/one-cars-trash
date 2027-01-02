import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageTitle } from "@/components/page-title";
import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/lib/auth-actions";
import { safeReturnPath } from "@/lib/return-path";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Ingresar" };

export default function SignInPage({ searchParams }: PageProps<"/ingresar">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-8 pb-16 sm:justify-center sm:pt-0 sm:pb-32">
      <Suspense fallback={<PageTitle>Ingresar</PageTitle>}>
        <SignIn searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SignIn({
  searchParams,
}: Pick<PageProps<"/ingresar">, "searchParams">) {
  const { error, volver } = await searchParams;
  const returnPath = safeReturnPath(volver);

  if (await getSession()) {
    redirect(returnPath);
  }

  const isPublishing = returnPath === "/pedir";

  return (
    <>
      <div className="flex flex-col gap-3">
        <PageTitle>
          {isPublishing ? "Ingresa para publicar tu pedido" : "Ingresar"}
        </PageTitle>
        <p className="text-[1.0625rem] text-pretty text-muted-foreground">
          {isPublishing
            ? "Guardamos lo que escribiste. Al volver solo tendrás que publicarlo."
            : "Usa tu cuenta de Google para pedir repuestos o cotizar."}
        </p>
      </div>
      {error ? (
        <p role="alert" className="text-destructive">
          No pudimos completar el ingreso. Intenta de nuevo.
        </p>
      ) : null}
      <form action={signInWithGoogle}>
        <input type="hidden" name="volver" value={returnPath} />
        <Button type="submit" size="lg" className="w-full">
          Continuar con Google
        </Button>
      </form>
    </>
  );
}
