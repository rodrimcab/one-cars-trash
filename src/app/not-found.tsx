import Link from "next/link";

import { PageTitle } from "@/components/page-title";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-8 pb-16 sm:justify-center sm:pt-0 sm:pb-32">
      <div className="flex flex-col gap-3">
        <PageTitle>No encontramos esta página</PageTitle>
        <p className="text-[1.0625rem] text-muted-foreground">
          Puede que el enlace esté incompleto o que ya no exista.
        </p>
      </div>
      <Link href="/" className={buttonVariants({ size: "lg" })}>
        Ir al inicio
      </Link>
    </main>
  );
}
