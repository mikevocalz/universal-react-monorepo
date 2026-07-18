import type { Metadata } from "next";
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

// §PROMPT-2 zero-flash theme override — inline script sets data-theme before
// first paint, keeping the root layout static/cacheable (16.3 cacheComponents:
// a cookies() read here would make every route a blocking navigation).
const THEME_SCRIPT =
  "try{var m=document.cookie.match(/(?:^|; )sos-theme=(light|dark)/);" +
  "if(m)document.documentElement.setAttribute('data-theme',m[1]);}catch(e){}";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "PerformingGroup",
              name: "Songs of Solomon: An Inspirational Ensemble",
              foundingDate: "2001",
              founder: { "@type": "Person", name: "Chantel Renee Wright" },
              foundingLocation: "Harlem, New York",
              url: "https://www.sosinspires.org",
              sameAs: [
                "https://www.instagram.com/sosinspires/",
                "https://www.facebook.com/sosinspires",
              ],
            }),
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <NextTopLoader color="var(--color-accent)" height={3} showSpinner={false} />
        {children}
      </body>
    </html>
  );
}
