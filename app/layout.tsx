import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://trinovaoverseas.in"),
  title: "Trinova Overseas — Premium Indian G-9 Bananas · Farm to Port",
  description:
    "Direct Indian exporter of premium Cavendish G-9 bananas. From the Nimar belt of Madhya Pradesh to international markets. FSSAI & APEDA certified.",
  keywords: [
    "G-9 bananas",
    "Cavendish bananas India",
    "banana exporter India",
    "Mundra port banana export",
    "Nimar belt bananas",
    "Trinova Overseas",
  ],
  openGraph: {
    title: "Trinova Overseas — Premium Indian G-9 Bananas",
    description: "Farm to port. Direct from the Nimar belt of Madhya Pradesh.",
    url: "https://trinovaoverseas.in",
    siteName: "Trinova Overseas",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trinova Overseas — Premium Indian G-9 Bananas",
    description: "Farm to port. Direct from India.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
