import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
export default function Page() {
  return (
    <main className="auth-page">
      <Link href="/">← Living NYC</Link>
      {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY ? (
        <SignIn />
      ) : (
        <section className="auth-notice">
          <h1>Your account, your choice.</h1>
          <p>
            Google, Facebook, and email sign-in are supported by our
            authentication integration. Account registration is not enabled on
            this installation yet.
          </p>
          <p>
            You can explore every public program without signing in. Saved
            programs stay in this browser.
          </p>
          <Link className="primary" href="/">
            Explore programs
          </Link>
        </section>
      )}
    </main>
  );
}
