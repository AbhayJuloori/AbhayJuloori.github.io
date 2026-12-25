import type { Metadata } from "next";
import localFont from "next/font/local";
import { AmbientBackdrop } from "@/components/ambient-backdrop";
import { MotionLayer } from "@/components/motion-layer";
import "./globals.css";
import "../styles/freight-workbench.css";

// Self-hosted: Google Fonts sometimes returns font URLs without a file extension, which crashes next/font/google builds.
const instrumentSans = localFont({
  src: "./fonts/instrument-sans-latin.woff2",
  weight: "400 700",
  variable: "--font-instrument-sans",
  display: "swap",
});

const caveat = localFont({
  src: "./fonts/caveat-latin.woff2",
  weight: "500 600",
  variable: "--font-caveat",
  display: "swap",
});

const ibmPlexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-latin-500.woff2", weight: "500" },
    { path: "./fonts/ibm-plex-mono-latin-600.woff2", weight: "600" },
  ],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const description =
  "Applied data scientist building analytical systems from the data and model through to the decision interface.";

export const metadata: Metadata = {
  metadataBase: new URL("https://abhayjuloori.github.io"),
  title: "Abhay Juloori — Applied Data Scientist",
  description,
  // Social titles and descriptions are left out so each page's own metadata fills them in.
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    url: "./",
    siteName: "Abhay Juloori",
  },
  twitter: { card: "summary" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${caveat.variable} ${ibmPlexMono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Arms scroll reveals before first paint; without JS or with reduced motion everything stays visible. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('motion');setTimeout(function(){if(!d.dataset.hydrated)d.classList.remove('motion')},4000)}",
          }}
        />
      </head>
      <body>
        <AmbientBackdrop />
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {children}
        <MotionLayer />
      </body>
    </html>
  );
}
