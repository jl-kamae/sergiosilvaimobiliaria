import { useEffect, useState } from "react";
import { ImageIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { isStoragePhotoPath, type BoMedia } from "@/lib/bo-property-cover";

/** Miniatura autenticada da fotografia de capa (funciona também em rascunhos). */
export function BoPropertyCover({ cover, title }: { cover: BoMedia | null; title: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let revoked: string | null = null;
    let cancelled = false;

    async function load() {
      if (!cover) {
        setSrc(null);
        return;
      }
      if (cover.url.includes("picsum.photos") || cover.url.startsWith("http")) {
        setSrc(cover.url);
        return;
      }
      if (isStoragePhotoPath(cover.caption)) {
        const { data, error } = await supabase.storage
          .from("property-photos")
          .createSignedUrl(cover.caption!, 60 * 60);
        if (!cancelled && !error && data?.signedUrl) {
          setSrc(data.signedUrl);
          return;
        }
      }
      if (cover.url.startsWith("/api/public/photos/")) {
        setSrc(cover.url);
        return;
      }
      if (!cancelled) setSrc(null);
    }

    void load();
    return () => {
      cancelled = true;
      if (revoked) URL.revokeObjectURL(revoked);
    };
  }, [cover]);

  if (!src) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center bg-secondary text-muted-foreground">
        <ImageIcon className="size-8 opacity-50" strokeWidth={1.4} />
        <span className="sr-only">Sem fotografia · {title}</span>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-secondary">
      <img src={src} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
    </div>
  );
}
