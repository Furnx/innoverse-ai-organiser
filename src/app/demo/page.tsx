import Link from "next/link";

export default function DemoPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-6 py-12">
      <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
        Demo mode
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
        Explore without an account
      </h1>
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        Demo mode saves notes only in this browser tab. Nothing is kept after
        the tab closes. Use non-sensitive notes only and do not paste personal
        or confidential information.
      </p>
      <p className="text-base leading-7 text-slate-700">
        The full demo workspace is built in Stage 5 of the plan.
      </p>
      <Link href="/login" className="text-sm font-medium text-teal-800 underline">
        Back to sign in
      </Link>
    </main>
  );
}
