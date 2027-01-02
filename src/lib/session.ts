import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { auth } from "@/lib/auth";

/** Current session, or null. Deduplicated within a single request. */
export const getSession = cache(async () => {
  // Without this, Next.js also runs the query while prerendering the app shell
  // and aborts it, which Better Auth logs as an error with the session token.
  await connection();
  return auth.api.getSession({ headers: await headers() });
});

/**
 * Use in every protected page, server action and route handler.
 * Hiding UI is not an authorization check. Signed-out visitors come back to
 * `returnPath` after signing in.
 */
export async function requireUser(returnPath = "/") {
  const session = await getSession();

  if (!session) {
    redirect(`/ingresar?volver=${encodeURIComponent(returnPath)}`);
  }

  return session.user;
}
