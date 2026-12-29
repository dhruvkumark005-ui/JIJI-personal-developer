import type { Metadata, Viewport } from "next";
import { DM_Sans, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"]
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  style: ["normal", "italic"]
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"]
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://dhruvkumark005-ui.github.io/JIJI-personal-developer";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") ?? "";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "JIJI — Personal Developer",
    template: "%s · JIJI Personal Developer"
  },
  description: "A cinematic, privacy-first developer portfolio with interactive WebGL, an evidence-led skills matrix, local encryption tools, and a Windows desktop release path.",
  applicationName: "JIJI Personal Developer",
  keywords: ["developer portfolio", "Next.js", "TypeScript", "Three.js", "WebGL", "Web Crypto", "Tauri"],
  authors: [{ name: "JIJI Personal Developer" }],
  openGraph: {
    type: "website",
    title: "JIJI — Personal Developer",
    description: "Build with intent. Engineer with evidence.",
    images: [{ url: `${basePath}/preview.svg`, width: 1200, height: 630, alt: "JIJI Personal Developer portfolio cover" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "JIJI — Personal Developer",
    description: "Build with intent. Engineer with evidence.",
    images: [`${basePath}/preview.svg`]
  },
  icons: { icon: `${basePath}/favicon.svg`, shortcut: `${basePath}/favicon.svg` },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090d0f",
  colorScheme: "dark"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${instrumentSerif.variable} ${ibmPlexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
