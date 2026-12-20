import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-6 py-12">
      <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
        Personal AI organiser
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-slate-950">
        Innoverse AI Organiser
      </h1>
      <p className="text-base leading-7 text-slate-700">
        Turn messy notes into a short summary and action items kept in one
        organised place.
      </p>
      <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        This demo uses the Gemini free tier and non-sensitive notes only. Do
        not paste personal, confidential or sensitive information.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/login"
          className="rounded-lg bg-teal-700 px-4 py-3 text-sm font-medium text-white"
        >
          Sign in or create account
        </Link>
        <Link
          href="/demo"
          className="rounded-lg border border-teal-700 px-4 py-3 text-sm font-medium text-teal-800"
        >
          Try the demo
        </Link>
      </div>
      <p className="text-sm text-slate-500">Build in progress: Stage 2 accounts.</p>
    </main>
  );
}
