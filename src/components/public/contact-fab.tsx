import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLocale } from "@/components/public/locale-provider";

function digits(value: string) {
  return value.replace(/\D/g, "").replace(/^351/, "");
}

export function ContactFab() {
  const { t } = useLocale();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [phone, setPhone] = useState("927996520");
  const [whatsapp, setWhatsapp] = useState("927996520");
  const hidden =
    pathname.startsWith("/backoffice") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/api/");

  useEffect(() => {
    let cancelled = false;
    void supabase
      .from("site_settings")
      .select("phone,whatsapp")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled || !data) return;
        if (data.phone) setPhone(digits(data.phone));
        if (data.whatsapp) setWhatsapp(digits(data.whatsapp));
        else if (data.phone) setWhatsapp(digits(data.phone));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (hidden) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2 sm:bottom-6 sm:right-6">
      <a
        href={`https://wa.me/351${whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label={t("fab.whatsapp")}
        className="flex size-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-soft transition-transform hover:-translate-y-0.5"
      >
        <MessageCircle className="size-5" />
      </a>
      <a
        href={`tel:+351${phone}`}
        aria-label={t("fab.call")}
        className="flex size-12 items-center justify-center rounded-full bg-foreground text-background shadow-soft transition-transform hover:-translate-y-0.5"
      >
        <Phone className="size-5" />
      </a>
    </div>
  );
}
