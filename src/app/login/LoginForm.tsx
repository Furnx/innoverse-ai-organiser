"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signInAction, signUpAction, type AuthFormState } from "./actions";

const initialAuthState: AuthFormState = { error: null };

export function LoginForm() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, formSignIn, signInPending] = useActionState(
    signInAction,
    initialAuthState,
  );
  const [signUpState, formSignUp, signUpPending] = useActionState(
    signUpAction,
    initialAuthState,
  );

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 space-y-2">
        <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
          Personal AI organiser
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
          Innoverse AI Organiser
        </h1>
      </div>

      <div
        className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1"
        role="tablist"
        aria-label="Account access"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signin"}
          onClick={() => setMode("signin")}
          className={`rounded-md px-3 py-2 text-sm font-medium ${
            mode === "signin"
              ? "bg-white text-slate-950 shadow-sm"
              : "text-slate-600"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => setMode("signup")}
          className={`rounded-md px-3 py-2 text-sm font-medium ${
            mode === "signup"
              ? "bg-white text-slate-950 shadow-sm"
              : "text-slate-600"
          }`}
        >
          Create account
        </button>
      </div>

      {mode === "signin" ? (
        <form action={formSignIn} className="space-y-4">
          <div>
            <label
              htmlFor="signin-username"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Username
            </label>
            <input
              id="signin-username"
              name="username"
              autoComplete="username"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label
              htmlFor="signin-passcode"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Passcode
            </label>
            <input
              id="signin-passcode"
              name="passcode"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          {signInState.error ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              {signInState.error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={signInPending}
            className="w-full rounded-lg bg-teal-700 px-4 py-3 text-base font-medium text-white disabled:opacity-60"
          >
            {signInPending ? "Signing in..." : "Sign in"}
          </button>
        </form>
      ) : (
        <form action={formSignUp} className="space-y-4">
          <div>
            <label
              htmlFor="signup-username"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Username
            </label>
            <input
              id="signup-username"
              name="username"
              autoComplete="username"
              required
              minLength={3}
              maxLength={30}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label
              htmlFor="signup-passcode"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Passcode (at least 8 characters)
            </label>
            <input
              id="signup-passcode"
              name="passcode"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label
              htmlFor="signup-confirm-passcode"
              className="mb-1 block text-sm font-medium text-slate-800"
            >
              Confirm passcode
            </label>
            <input
              id="signup-confirm-passcode"
              name="confirmPasscode"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <p className="text-xs leading-5 text-slate-600">
            There is no passcode recovery in this version. Choose a passcode you
            can remember.
          </p>
          {signUpState.error ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              {signUpState.error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={signUpPending}
            className="w-full rounded-lg bg-teal-700 px-4 py-3 text-base font-medium text-white disabled:opacity-60"
          >
            {signUpPending ? "Creating account..." : "Create account"}
          </button>
        </form>
      )}

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          or
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <Link
        href="/demo"
        className="block w-full rounded-lg border border-teal-700 px-4 py-3 text-center text-base font-medium text-teal-800"
      >
        Try the demo without an account
      </Link>
      <p className="mt-2 text-center text-xs leading-5 text-slate-600">
        Demo notes disappear when you close the tab.
      </p>

      <p className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
        This app uses the Gemini free tier. Use non-sensitive notes only. Do not
        paste personal, confidential or sensitive information.
      </p>
    </div>
  );
}
