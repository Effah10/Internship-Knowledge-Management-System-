import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { ConditionalChrome } from "@/components/layout/conditional-chrome";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Internship Knowledge Management System",
  description: "Prototype for the UMaT Training Unit internship knowledge platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body
        className={`${montserrat.className} min-h-screen text-slate-900 antialiased`}
      >
        <ConditionalChrome>{children}</ConditionalChrome>
      </body>
    </html>
  );
}
