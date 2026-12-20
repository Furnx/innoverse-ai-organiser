"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  signInWithUsernamePasscode,
  signUpWithUsernamePasscode,
} from "@/lib/auth-service";
import { getClientIp } from "@/lib/request-ip";

export type AuthFormState = {
  error: string | null;
};

export async function signUpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const requestHeaders = await headers();
  const result = await signUpWithUsernamePasscode({
    username: String(formData.get("username") ?? ""),
    passcode: String(formData.get("passcode") ?? ""),
    confirmPasscode: String(formData.get("confirmPasscode") ?? ""),
    ip: getClientIp(requestHeaders),
    signUpEmail: async (body) => {
      await auth.api.signUpEmail({ body, headers: requestHeaders });
    },
  });

  if (!result.ok) {
    return { error: result.error };
  }

  redirect("/app");
}

export async function signInAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const requestHeaders = await headers();
  const result = await signInWithUsernamePasscode({
    username: String(formData.get("username") ?? ""),
    passcode: String(formData.get("passcode") ?? ""),
    ip: getClientIp(requestHeaders),
    signInUsername: async (body) => {
      await auth.api.signInUsername({ body, headers: requestHeaders });
    },
  });

  if (!result.ok) {
    return { error: result.error };
  }

  redirect("/app");
}

export async function signOutAction(): Promise<void> {
  const requestHeaders = await headers();
  try {
    await auth.api.signOut({ headers: requestHeaders });
  } catch {
    // Redirect anyway; the login page will show the signed-out state.
  }
  redirect("/login");
}
