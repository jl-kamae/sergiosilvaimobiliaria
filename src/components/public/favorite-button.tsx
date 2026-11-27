import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { isFavorite, toggleFavorite } from "@/lib/favorites";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/public/locale-provider";

export function FavoriteButton({
  id,
  className,
  size = "icon",
}: {
  id: string;
  className?: string;
  size?: "icon" | "sm";
}) {
  const { t } = useLocale();
  const [active, setActive] = useState(false);

  useEffect(() => {
    const sync = () => setActive(isFavorite(id));
    sync();
    window.addEventListener("ssi-favorites", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("ssi-favorites", sync);
      window.removeEventListener("storage", sync);
    };
  }, [id]);

  return (
    <Button
      type="button"
      size={size}
      variant="secondary"
      className={cn("bg-background/95", className)}
      aria-pressed={active}
      aria-label={active ? t("favorite.remove") : t("favorite.add")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setActive(toggleFavorite(id));
      }}
    >
      <Heart className={cn("size-4", active && "fill-gold text-gold-deep")} />
    </Button>
  );
}
