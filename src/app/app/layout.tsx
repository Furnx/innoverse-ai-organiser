import type { ReactNode } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { signOutAction } from "@/app/login/actions";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const displayName = user.name || "Account";

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/app" className="text-base font-semibold text-slate-950">
            Innoverse AI Organiser
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">{displayName}</span>
            <form action={signOutAction}>
              <button
                type="submit"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-5 text-amber-950 sm:px-6">
        Use non-sensitive notes only. This app uses the Gemini free tier.
      </div>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
