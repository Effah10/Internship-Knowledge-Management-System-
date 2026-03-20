import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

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
    <html lang="en">
      <body className="min-h-screen text-slate-900 antialiased">
        <div className="paper-grid relative flex min-h-screen flex-col overflow-x-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[20rem] bg-gradient-to-b from-brand-gold/10 to-transparent" />
          <Navbar />
          <main className="relative flex-1 py-8 sm:py-10">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
