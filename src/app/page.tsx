import Form from "next/form";

import { PageTitle } from "@/components/page-title";
import { SearchField } from "@/components/search-field";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pt-8 pb-16 sm:justify-center sm:pt-0 sm:pb-32">
      <div className="flex flex-col gap-6 sm:max-w-2xl sm:gap-8">
        <div className="flex flex-col gap-3 sm:gap-4">
          <PageTitle className="sm:text-[3.5rem] sm:leading-[1.05]">
            El repuesto usado que buscas, sin recorrer todas las hueseras
          </PageTitle>
          <p className="text-lg text-pretty text-muted-foreground sm:text-xl">
            Di qué pieza necesitas y los vendedores te cotizan. Tú eliges a
            quién escribirle por WhatsApp.
          </p>
        </div>
        <Form action="/pedir" className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="pieza" className="sr-only">
            Pieza que necesitas
          </label>
          <div className="sm:flex-1">
            <SearchField
              id="pieza"
              name="pieza"
              maxLength={80}
              placeholder="Faro, bómper, alternador…"
            />
          </div>
          <Button type="submit" size="lg">
            Pedir pieza
          </Button>
        </Form>
      </div>
    </main>
  );
}
