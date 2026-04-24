import { useStore } from "@/store/StoreProvider";
import { MessageCircle } from "lucide-react";

export const FloatingWhatsApp = () => {
  const { settings } = useStore();
  const phone = settings.storeWhatsapp.replace(/\D/g, "");
  if (!phone) return null;
  return (
    <a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open store WhatsApp"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-30 h-14 w-14 rounded-full bg-gradient-whatsapp shadow-float flex items-center justify-center text-white hover:scale-110 transition-transform animate-pulse-soft"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
};
