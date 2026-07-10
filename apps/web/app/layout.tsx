import type { Metadata } from "next";
import { cookies } from "next/headers";
import NextTopLoader from "nextjs-toploader";
import { fraunces, inter } from "./fonts";
import "./rn-globals";
import "./globals.css";

// One Next app hosts (site) public pages, (app) member surfaces, and the
// Payload admin (payload.config.ts lands with the CMS). noindex is scoped
// per route group, not here.
export const metadata: Metadata = {
  title: "Songs of Solomon: An Inspirational Ensemble",
  description:
    "A Harlem-based inspirational choir serving the world community through music — to uplift, inspire, serve, educate and entertain.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // §PROMPT-2: user theme override, server-rendered for zero flash.
  const theme = (await cookies()).get("sos-theme")?.value;
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable}`}
      {...(theme === "light" || theme === "dark" ? { "data-theme": theme } : {})}
    >
      <body className="flex min-h-dvh flex-col font-sans">
        <NextTopLoader color="var(--color-accent)" height={3} showSpinner={false} />
        {children}
      </body>
    </html>
  );
}
