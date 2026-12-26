export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        El repuesto usado que buscas, sin recorrer todas las hueseras
      </h1>
      <p className="text-lg text-pretty text-muted-foreground">
        Busca una pieza o publica la que necesitas, y los vendedores de Santa
        Ana te cotizan.
      </p>
      <p className="text-sm text-muted-foreground">
        Estamos construyendo el sitio. Pronto podrás hacer tu primer pedido.
      </p>
    </main>
  );
}
