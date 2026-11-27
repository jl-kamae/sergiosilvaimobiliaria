import { useEffect, useState } from "react";
import { Check, Copy, Facebook, Linkedin, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { facebookShareUrl, linkedInShareUrl, propertyShareText, whatsappShareUrl } from "@/lib/property-share";

type PropertyShareProps = {
  title: string;
  reference: string;
  path: string;
};

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M20.5 3.5A11 11 0 0 0 3.1 17.4L2 22l4.7-1.1A11 11 0 1 0 20.5 3.5Zm-8.5 17a9 9 0 0 1-4.6-1.3l-.3-.2-2.8.7.7-2.7-.2-.3a9 9 0 1 1 7.2 3.8Zm5-6.7c-.3-.1-1.6-.8-1.9-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.6.1a7.4 7.4 0 0 1-2.2-1.4 8.2 8.2 0 0 1-1.5-1.9c-.2-.3 0-.4.1-.6l.4-.5.1-.3a.5.5 0 0 0 0-.5l-.6-1.4c-.2-.4-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4.1 5.3 5.3 0 0 0 3.2.8 2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.6-.3Z" />
    </svg>
  );
}

export function PropertyShare({ title, reference, path }: PropertyShareProps) {
  const [copied, setCopied] = useState(false);
  const [absoluteUrl, setAbsoluteUrl] = useState("");

  useEffect(() => {
    setAbsoluteUrl(new URL(path, window.location.origin).toString());
  }, [path]);

  async function copyLink() {
    const url = absoluteUrl || new URL(path, window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Ligação copiada");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar a ligação.");
    }
  }

  if (!absoluteUrl) {
    return (
      <div className="mt-5 border-t border-border pt-5">
        <p className="flex items-center gap-2 text-xs uppercase text-muted-foreground">
          <Share2 className="size-3.5" />
          Partilhar imóvel
        </p>
      </div>
    );
  }

  const text = propertyShareText(title, reference, absoluteUrl);

  return (
    <div className="mt-5 border-t border-border pt-5">
      <p className="flex items-center gap-2 text-xs uppercase text-muted-foreground">
        <Share2 className="size-3.5" />
        Partilhar imóvel
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <a href={whatsappShareUrl(text)} target="_blank" rel="noreferrer">
            <WhatsAppIcon className="size-4" />
            WhatsApp
          </a>
        </Button>
        <Button asChild variant="outline" size="icon" aria-label="Partilhar no Facebook">
          <a href={facebookShareUrl(absoluteUrl)} target="_blank" rel="noreferrer">
            <Facebook />
          </a>
        </Button>
        <Button asChild variant="outline" size="icon" aria-label="Partilhar no LinkedIn">
          <a href={linkedInShareUrl(absoluteUrl)} target="_blank" rel="noreferrer">
            <Linkedin />
          </a>
        </Button>
        <Button type="button" variant="outline" size="icon" aria-label="Copiar ligação" onClick={copyLink}>
          {copied ? <Check /> : <Copy />}
        </Button>
      </div>
    </div>
  );
}
