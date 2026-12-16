import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "XSpace - Cafe | Co-Work | Workshop",
  description: "A modern creative space for cafe, co-working and workshops",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
