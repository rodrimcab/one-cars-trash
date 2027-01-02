import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageTitle } from "@/components/page-title";
import { formatNames } from "@/lib/format";
import { getMakeOptions } from "@/lib/reference-data";
import { requireSeller } from "@/lib/sellers";

export const metadata: Metadata = { title: "Pedidos por cotizar" };

export default function SellPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-1 px-5 pt-2 pb-16 sm:pt-8">
      <PageTitle>Pedidos por cotizar</PageTitle>
      <Suspense
        fallback={<p className="py-2.5 text-muted-foreground">Cargando…</p>}
      >
        <SellerMakes />
      </Suspense>
    </main>
  );
}

async function SellerMakes() {
  const [seller, makes] = await Promise.all([
    requireSeller("/vender"),
    getMakeOptions(),
  ]);

  return (
    <p className="flex flex-wrap items-center gap-x-2.5 text-muted-foreground">
      {seller.makes.length === makes.length
        ? "De todas las marcas"
        : `De ${formatNames(seller.makes.map((make) => make.name))}`}
      <Link
        href="/vender/perfil"
        className="flex h-11 items-center rounded-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-primary/40"
      >
        Cambiar
      </Link>
    </p>
  );
}
