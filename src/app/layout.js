import "./globals.css";
import ToastProvider from "@/components/global/Toast";
import { Archivo, Fraunces } from "next/font/google";
import localFont from "next/font/local";

const serif = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-serif",
  display: "swap",
});

// Condensed caps for headlines (Archivo's width axis, set to 62% in globals.css)
const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});

const sans = localFont({
  src: [
    { path: "../public/assets/fonts/GeneralSans-Regular.otf", weight: "400", style: "normal" },
    { path: "../public/assets/fonts/GeneralSans-Semibold.otf", weight: "600", style: "normal" },
    { path: "../public/assets/fonts/GeneralSans-Bold.otf", weight: "700", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = "https://thearenaofchampions.org";
const TITLE = "The Arena of Champions — Raising Champions for Global Impact";
const DESCRIPTION =
  "The Arena of Champions is a church in Owerri, Imo State. Five Sunday services, yearly conferences, and a School of Ministry — pointing people to the life of a champion.";
const LOGO = "https://res.cloudinary.com/samueladexcloudinary/image/upload/v1739623614/ch_logo_cg7qlr.png";
const OG_IMAGE =
  "https://res.cloudinary.com/samueladexcloudinary/image/upload/c_crop,g_north,h_0.82/c_fill,w_1200,h_630,g_auto/f_jpg,q_auto/v1748796526/FB_IMG_1748600889597_e1zmtu.jpg";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0A09",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s — The Arena of Champions",
  },
  description: DESCRIPTION,
  keywords: ["The Arena of Champions", "TAC", "church in Owerri", "Bishop Moses Anozie", "Lyrics Amplified", "His Glory Conference", "School of Ministry"],
  applicationName: "The Arena of Champions",
  icons: { icon: LOGO, shortcut: LOGO, apple: LOGO },
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "The Arena of Champions",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Worship at The Arena of Champions" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  verification: {
    google: "3JNdBVvDvV8TFk5ch5DmkjQtnCq47s23wziCXCIHwHs",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${sans.variable}`}>
      <body className="relative antialiased">
        <ToastProvider />
        {children}
      </body>
    </html>
  );
}
