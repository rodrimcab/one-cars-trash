"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { safeReturnPath } from "@/lib/return-path";

export async function signInWithGoogle(formData: FormData) {
  const returnPath = safeReturnPath(formData.get("volver"));

  const { url } = await auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: returnPath,
      errorCallbackURL: `/ingresar?volver=${encodeURIComponent(returnPath)}`,
    },
    headers: await headers(),
  });

  if (!url) {
    throw new Error("Google sign-in did not return an authorization URL");
  }

  redirect(url);
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
