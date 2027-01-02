import { getModelNames } from "@/lib/reference-data";

/** Model suggestions for a make. Public: it only returns reference data. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/models/[makeId]">,
) {
  const { makeId } = await params;

  if (!/^[a-z0-9-]{1,50}$/.test(makeId)) {
    return Response.json([], { status: 404 });
  }

  return Response.json(await getModelNames(makeId), {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
