import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export async function getOptionalUser() {
  const session = await getSession();
  return session?.user ?? null;
}

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireUser() {
  const session = await requireSession();
  return session.user;
}

export async function getSessionFromRequestHeaders(requestHeaders: Headers) {
  return auth.api.getSession({ headers: requestHeaders });
}
