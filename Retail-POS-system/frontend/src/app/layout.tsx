import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Header from '@/components/Header';
import Footer from '@/components/Footer';

// Font optimization
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Enhanced metadata
export const metadata: Metadata = {
  title: "SmartRetail Pulse | Retail POS Automation",
  description: "Your store's morning report—automated and on time. A comprehensive retail POS automation solution.",
  authors: [{ name: "SmartRetail" }],
  keywords: ["retail", "POS", "automation", "business intelligence", "sales analytics"],
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable}`}>
      <body className="antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
