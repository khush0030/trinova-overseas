import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trinova Overseas — Coming Soon",
  description: "Trinova Overseas. Site launching soon.",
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
