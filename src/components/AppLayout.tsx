import { ReactNode } from "react";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

export const AppLayout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen flex flex-col">
    <Header />
    <main className="flex-1 container mx-auto py-4 sm:py-6 pb-24 md:pb-8">{children}</main>
    <BottomNav />
    <FloatingWhatsApp />
  </div>
);
