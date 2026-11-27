import type { Metadata, Viewport } from "next";
import { Manrope, Oswald } from "next/font/google";
import "./globals.css";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-oswald",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const publicUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
  : process.env.VERCEL_URL
    ? new URL(`https://${process.env.VERCEL_URL}`)
    : new URL("http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: publicUrl,
  title: { default: "JOUA CAR | Location de voitures au Maroc", template: "%s | JOUA CAR" },
  description: "Découvrez nos voitures de location au Maroc et demandez un devis pour vos dates.",
  applicationName: "JOUA CAR",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_MA",
    siteName: "JOUA CAR",
    title: "JOUA CAR | Location de voitures au Maroc",
    description: "Choisissez votre voiture et demandez un devis pour votre séjour au Maroc.",
  },
  twitter: {
    card: "summary_large_image",
    title: "JOUA CAR | Location de voitures au Maroc",
    description: "Choisissez votre voiture et demandez un devis pour votre séjour au Maroc.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#19251f",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body className={`${manrope.variable} ${oswald.variable}`}>{children}</body></html>;
}
