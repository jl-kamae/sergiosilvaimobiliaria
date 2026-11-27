import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { COMPANY_NAME } from "@/lib/brand";
import { useLocale } from "@/components/public/locale-provider";

export function SiteFooter() {
  const { t } = useLocale();
  return (
    <footer className="border-t border-border px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <BrandLockup className="flex items-center gap-3" />
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {COMPANY_NAME}
          </p>
          <Button asChild variant="link" size="sm" className="text-muted-foreground">
            <Link to="/backoffice">
              {t("cta.teamArea")}
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <nav aria-label={t("footer.legalNav")} className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <Link to="/privacidade" className="hover:text-foreground">
            {t("footer.privacy")}
          </Link>
          <Link to="/termos" className="hover:text-foreground">
            {t("footer.terms")}
          </Link>
          <Link to="/cookies" className="hover:text-foreground">
            {t("footer.cookies")}
          </Link>
          <Link to="/blog" className="hover:text-foreground">
            {t("footer.blog")}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
