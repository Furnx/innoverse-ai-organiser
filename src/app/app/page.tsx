import { requireUser } from "@/lib/session";

export default async function AppHomePage() {
  const user = await requireUser();
  const displayName = user.name || user.username || "there";

  return (
    <section className="space-y-4">
      <p className="text-sm font-medium uppercase tracking-wide text-teal-700">
        Dashboard
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
        Welcome, {displayName}
      </h1>
      <p className="max-w-2xl text-base leading-7 text-slate-700">
        Your account is signed in. Notes, summaries and action items will appear
        here as the next stages are built.
      </p>
    </section>
  );
}
