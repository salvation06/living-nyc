import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
export default function Page() {
  return (
    <main className="auth-page">
      <Link href="/">← Living NYC</Link>
      {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY ? (
        <SignUp />
      ) : (
        <p>
          Account creation is not configured yet.{" "}
          <Link href="/">Browse anonymously.</Link>
        </p>
      )}
    </main>
  );
}
