import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/public/locale-provider";

const KEY = "ssi_cookie_consent";

export function CookieBanner() {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(!window.localStorage.getItem(KEY));
    } catch {
      setVisible(false);
    }
  }, []);

  function save(value: "essential" | "all") {
    window.localStorage.setItem(KEY, value);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4 sm:px-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-md border border-border bg-card/95 p-4 shadow-soft backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t("cookie.message")}{" "}
          <Link to="/cookies" className="underline underline-offset-4 hover:text-foreground">
            {t("footer.cookies")}
          </Link>
          .
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => save("essential")}>
            {t("cookie.reject")}
          </Button>
          <Button
            type="button"
            size="sm"
            className="bg-gold text-accent-foreground hover:bg-gold-soft"
            onClick={() => save("all")}
          >
            {t("cookie.accept")}
          </Button>
        </div>
      </div>
    </div>
  );
}
