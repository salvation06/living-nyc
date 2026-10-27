import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { headers } from "next/headers";
import "./globals.css";
import "./analytics.css";
import "./theme.css";
export const metadata: Metadata = {
  icons: {
    icon: [
      {
        url: "/favicon.ico?v=pink-1",
        type: "image/x-icon",
        sizes: "16x16 32x32 48x48 64x64 128x128 256x256",
      },
      {
        url: "/living-nyc-icon.png?v=pink-1",
        type: "image/png",
        sizes: "512x512",
      },
    ],
    shortcut: "/favicon.ico?v=pink-1",
    apple: {
      url: "/apple-touch-icon.png?v=pink-1",
      sizes: "180x180",
      type: "image/png",
    },
  },
  title: "Living NYC — a little help, a real conversation.",
  description:
    "Discover overlooked NYC programs. Talk to source-grounded guides, save useful resources, and explore the public data behind them.",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") || undefined;
  const enabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.CLERK_SECRET_KEY,
  );
  return (
    <html lang="en">
      <body>
        {enabled ? (
          <ClerkProvider
            nonce={nonce}
            appearance={{
              variables: {
                colorPrimary: "#df006c",
                colorBackground: "#141824",
                colorForeground: "#f4f5fa",
                colorInput: "#0e121c",
                colorInputForeground: "#f4f5fa",
                colorNeutral: "#ffffff",
                colorMutedForeground: "#abb6cc",
                borderRadius: "10px",
              },
            }}
            localization={{
              signIn: { start: { title: "Sign in to Living NYC" } },
            }}
          >
            {children}
          </ClerkProvider>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
