import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Montserrat, Poppins } from "next/font/google";
import { ContactBar } from "@/components/layout/contact-bar";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MotionProvider } from "@/components/motion/motion-provider";
import { getContactActions } from "@/lib/contact-links";
import { getCompany } from "@/lib/projects";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-poppins",
  display: "swap",
});

const company = getCompany();
const siteUrl = getSiteUrl();
const description = `${company.tagline} ${company.strapline}`;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: { default: company.name, template: `%s | ${company.name}` },
  description,
  openGraph: { type: "website", siteName: company.name, title: company.name, description },
  twitter: { card: "summary_large_image", title: company.name, description },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const actions = getContactActions();
  return (
    <html lang="en" className={`${montserrat.variable} ${poppins.variable}`}>
      <head>
        {/* Every image and video is on the Sanity CDN. No crossOrigin: <img> requests are not CORS, so a CORS preconnect would not be reused. */}
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}"}</style>
        </noscript>
      </head>
      <body className={actions.length > 0 ? "pb-16 md:pb-0" : undefined}>
        <MotionProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:font-display focus:font-bold focus:uppercase focus:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <SiteFooter />
        <ContactBar actions={actions} />
        <FloatingWhatsApp actions={actions} />
        </MotionProvider>
      </body>
    </html>
  );
}
