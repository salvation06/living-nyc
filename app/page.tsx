import { Suspense } from "react";
import { programs, SNAPSHOT_DATE } from "@/lib/programs";
import { LivingApp } from "@/components/living-app";
export default function Page() {
  return (
    <Suspense
      fallback={<main className="loading">Opening your neighborhood…</main>}
    >
      <LivingApp
        programs={programs.map(({ raw, ...p }) => p)}
        snapshot={SNAPSHOT_DATE}
        authEnabled={Boolean(
          process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
          process.env.CLERK_SECRET_KEY,
        )}
      />
    </Suspense>
  );
}
