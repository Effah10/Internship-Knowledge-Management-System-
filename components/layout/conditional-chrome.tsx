"use client";

import { usePathname } from "next/navigation";
import { IKnowChatbot } from "@/components/chat/iknow-chatbot";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

type ConditionalChromeProps = {
  children: React.ReactNode;
};

export function ConditionalChrome({ children }: ConditionalChromeProps) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const isAdminArea = pathname.startsWith("/admin");

  if (isAuthPage || isAdminArea) {
    return <>{children}</>;
  }

  return (
    <div className="paper-grid relative flex min-h-screen flex-col overflow-x-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[20rem] bg-gradient-to-b from-brand-gold/10 to-transparent" />
      <Navbar />
      <main className="relative flex-1 py-8 sm:py-10">{children}</main>
      <Footer />
      <IKnowChatbot />
    </div>
  );
}
