import { useState, useTransition } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { FileText, Sparkles, Plus, Trash2, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addPropertyDocument } from "@/lib/bo.functions";
import { generatePropertyDescription, generateSocialCopy, translatePropertyToEnglish } from "@/lib/ai-copy.functions";
import {
  documentKinds,
  extractOps,
  proposalStatuses,
  type PropertyOps,
  type PropertyProposal,
  type DocumentKindId,
} from "@/lib/property-ops";
import { amenityFilters, featuresHaveAmenity, toggleAmenityFeature, type AmenityId } from "@/lib/property-amenities";
import { extractMediaMeta, type PropertyMediaMeta } from "@/lib/property-media-meta";
import { extractI18n, emptyI18n, type PropertyI18n } from "@/lib/property-i18n";
import { socialPlatforms, type SocialPlatformId } from "@/lib/social-copy";
import { supabase } from "@/integrations/supabase/client";

type Media = { id: string; url: string; caption: string | null; kind?: string | null };

type Props = {
  edit: Record<string, unknown>;
  setEdit: (row: Record<string, unknown>) => void;
  descriptionRef: React.RefObject<HTMLTextAreaElement | null>;
};

export function BoPropertyExtras({ edit, setEdit, descriptionRef }: Props) {
  const ops = extractOps(edit["features"]);
  const [localOps, setLocalOps] = useState<PropertyOps>(ops);
  const [localMedia, setLocalMedia] = useState<PropertyMediaMeta>(() => extractMediaMeta(edit["features"]));
  const [localI18n, setLocalI18n] = useState<PropertyI18n>(() => {
    const fromEdit = edit["i18n"];
    if (fromEdit && typeof fromEdit === "object") {
      const row = fromEdit as Record<string, unknown>;
      return {
        title_en: typeof row["title_en"] === "string" ? row["title_en"] : "",
        description_en: typeof row["description_en"] === "string" ? row["description_en"] : "",
      };
    }
    return extractI18n(edit["features"]);
  });
  const [docKind, setDocKind] = useState<DocumentKindId>("caderneta_predial");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [socialPlatform, setSocialPlatform] = useState<SocialPlatformId>("facebook");
  const [socialText, setSocialText] = useState("");
  const [pending, startTransition] = useTransition();
  const addDoc = useServerFn(addPropertyDocument);
  const genDesc = useServerFn(generatePropertyDescription);
  const genSocial = useServerFn(generateSocialCopy);
  const genEn = useServerFn(translatePropertyToEnglish);
  const propertyId = typeof edit["id"] === "string" ? edit["id"] : null;
  const media = Array.isArray(edit["property_media"]) ? (edit["property_media"] as Media[]) : [];
  const documents = media.filter((m) => m.kind === "documento");
  const featureList = Array.isArray(edit["features"])
    ? edit["features"].filter((f): f is string => typeof f === "string")
    : [];

  function patchOps(next: PropertyOps) {
    setLocalOps(next);
    setEdit({ ...edit, ops: next, i18n: localI18n, features: edit["features"] });
  }

  function patchMedia(next: PropertyMediaMeta) {
    setLocalMedia(next);
    setEdit({ ...edit, media: next, i18n: localI18n, features: edit["features"] });
  }

  function patchI18n(next: PropertyI18n) {
    setLocalI18n(next);
    setEdit({ ...edit, i18n: next, ops: localOps, media: localMedia, features: edit["features"] });
  }

  function toggleAmenity(id: AmenityId, enabled: boolean) {
    setEdit({
      ...edit,
      features: toggleAmenityFeature(featureList, id, enabled),
      ops: localOps,
      media: localMedia,
      i18n: localI18n,
    });
  }

  function addProposal() {
    const proposal: PropertyProposal = {
      id: crypto.randomUUID(),
      amount: typeof edit["price"] === "number" ? Number(edit["price"]) : 0,
      counter_amount: null,
      status: "recebida",
      note: "",
      created_at: new Date().toISOString(),
    };
    patchOps({ ...localOps, proposals: [proposal, ...localOps.proposals] });
  }

  function updateProposal(id: string, patch: Partial<PropertyProposal>) {
    patchOps({
      ...localOps,
      proposals: localOps.proposals.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  }

  async function uploadDocument() {
    if (!propertyId || !docFile) {
      toast.error(propertyId ? "Escolha um ficheiro." : "Guarde o imóvel antes de anexar documentos.");
      return;
    }
    const ext = docFile.name.toLowerCase().endsWith(".pdf")
      ? "pdf"
      : docFile.type === "image/png"
        ? "png"
        : docFile.type === "image/webp"
          ? "webp"
          : "jpg";
    const path = `${propertyId}/docs/${crypto.randomUUID()}.${ext}`;
    const upload = await supabase.storage.from("property-photos").upload(path, docFile);
    if (upload.error) {
      toast.error("Não foi possível enviar o documento.");
      return;
    }
    const result = await addDoc({ data: { propertyId, path, docKind } });
    setEdit({
      ...edit,
      property_media: [
        ...media,
        { id: result.id, url: `/api/staff/documents/${result.id}`, caption: `${docKind} · ${path}`, kind: "documento" },
      ],
    });
    setDocFile(null);
    toast.success("Documento arquivado.");
  }

  async function openDocument(id: string) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) {
      toast.error("Sessão expirada.");
      return;
    }
    const res = await fetch(`/api/staff/documents/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      toast.error("Não foi possível descarregar o documento.");
      return;
    }
    const blob = await res.blob();
    const href = URL.createObjectURL(blob);
    window.open(href, "_blank", "noopener,noreferrer");
  }

  function generateDescription() {
    const title = (document.getElementById("title") as HTMLInputElement | null)?.value.trim() || String(edit["title"] ?? "").trim();
    if (!title) {
      toast.error("Escreva primeiro o título do imóvel no separador «Informação».");
      return;
    }
    startTransition(async () => {
      try {
        const result = await genDesc({
          data: {
            title: (document.getElementById("title") as HTMLInputElement | null)?.value.trim() || String(edit["title"] ?? ""),
            property_type: String(edit["property_type"] ?? "apartamento"),
            operation: edit["operation"] === "arrendamento" ? "arrendamento" : "venda",
            rooms: String(edit["rooms"] ?? "T3"),
            bathrooms: typeof edit["bathrooms"] === "number" ? edit["bathrooms"] : null,
            area_util: typeof edit["area_util"] === "number" ? edit["area_util"] : null,
            area_bruta: typeof edit["area_bruta"] === "number" ? edit["area_bruta"] : null,
            year: typeof edit["year"] === "number" ? edit["year"] : null,
            energy_certificate: typeof edit["energy_certificate"] === "string" ? edit["energy_certificate"] : null,
            zone: typeof edit["zone"] === "string" ? edit["zone"] : null,
            council: typeof edit["council"] === "string" ? edit["council"] : null,
            district: typeof edit["district"] === "string" ? edit["district"] : null,
            price: typeof edit["price"] === "number" ? edit["price"] : 0,
            features: Array.isArray(edit["features"])
              ? edit["features"].filter((f): f is string => typeof f === "string")
              : [],
          },
        });
        if (descriptionRef.current) {
          descriptionRef.current.value = result.text;
          descriptionRef.current.dispatchEvent(new Event("input", { bubbles: true }));
        }
        setEdit({ ...edit, description_pt: result.text, ops: localOps });
        toast.success(result.source === "ia" ? "Descrição gerada pela IA." : "Descrição gerada (modelo local).");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Não foi possível gerar a descrição.");
      }
    });
  }

  function generateSocial() {
    if (!((document.getElementById("title") as HTMLInputElement | null)?.value.trim() || String(edit["title"] ?? "").trim())) {
      toast.error("Escreva primeiro o título do imóvel no separador «Informação».");
      return;
    }
    startTransition(async () => {
      try {
        const result = await genSocial({
          data: {
            platform: socialPlatform,
            title: (document.getElementById("title") as HTMLInputElement | null)?.value.trim() || String(edit["title"] ?? ""),
            property_type: String(edit["property_type"] ?? "apartamento"),
            operation: edit["operation"] === "arrendamento" ? "arrendamento" : "venda",
            rooms: String(edit["rooms"] ?? "T3"),
            bathrooms: typeof edit["bathrooms"] === "number" ? edit["bathrooms"] : null,
            area_util: typeof edit["area_util"] === "number" ? edit["area_util"] : null,
            area_bruta: typeof edit["area_bruta"] === "number" ? edit["area_bruta"] : null,
            year: typeof edit["year"] === "number" ? edit["year"] : null,
            energy_certificate: typeof edit["energy_certificate"] === "string" ? edit["energy_certificate"] : null,
            zone: typeof edit["zone"] === "string" ? edit["zone"] : null,
            council: typeof edit["council"] === "string" ? edit["council"] : null,
            district: typeof edit["district"] === "string" ? edit["district"] : null,
            price: typeof edit["price"] === "number" ? edit["price"] : 0,
            features: Array.isArray(edit["features"])
              ? edit["features"].filter((f): f is string => typeof f === "string")
              : [],
          },
        });
        setSocialText(result.text);
        toast.success(result.source === "ia" ? "Texto gerado pela IA." : "Texto gerado (modelo local).");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Não foi possível gerar o texto.");
      }
    });
  }

  function translateToEnglish() {
    const title =
      (document.getElementById("title") as HTMLInputElement | null)?.value.trim() || String(edit["title"] ?? "").trim();
    const description =
      descriptionRef.current?.value.trim() ||
      (typeof edit["description_pt"] === "string" ? edit["description_pt"] : "") ||
      "";
    if (!title) {
      toast.error("Escreva primeiro o título do imóvel no separador «Informação».");
      return;
    }
    startTransition(async () => {
      try {
        const result = await genEn({ data: { title, description } });
        patchI18n({
          title_en: result.title_en || emptyI18n().title_en,
          description_en: result.description_en || emptyI18n().description_en,
        });
        toast.success(result.source === "ia" ? "Versão em inglês gerada pela IA." : "Versão em inglês gerada (modelo local).");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Não foi possível traduzir.");
      }
    });
  }

  return (
    <div className="sm:col-span-2 space-y-8 border-t border-border pt-6">
      <section className="space-y-4">
        <p className="text-xs uppercase text-gold-deep">Inglês (site público)</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg">Título e descrição em inglês</h3>
          <Button type="button" variant="outline" size="sm" disabled={pending} onClick={translateToEnglish}>
            <Sparkles className="size-3.5" />
            Gerar com IA a partir do português
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Se estiver vazio, o site em inglês mostra o texto em português. Guarde o imóvel para publicar.
        </p>
        <div className="space-y-2">
          <Label htmlFor="title_en">Título (EN)</Label>
          <Input
            id="title_en"
            value={localI18n.title_en}
            onChange={(e) => patchI18n({ ...localI18n, title_en: e.target.value })}
            placeholder="English title"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description_en">Descrição (EN)</Label>
          <Textarea
            id="description_en"
            rows={5}
            value={localI18n.description_en}
            onChange={(e) => patchI18n({ ...localI18n, description_en: e.target.value })}
            placeholder="English description"
          />
        </div>
      </section>

      <section className="space-y-4">
        <p className="text-xs uppercase text-gold-deep">Características e multimédia</p>
        <h3 className="text-lg">Filtros do site e visita virtual</h3>
        <div className="flex flex-wrap gap-2">
          {amenityFilters.map((amenity) => {
            const on = featuresHaveAmenity(featureList, amenity.id);
            return (
              <button
                key={amenity.id}
                type="button"
                className={`rounded-md border px-3 py-1.5 text-xs ${on ? "border-gold bg-gold-soft" : "border-border"}`}
                onClick={() => toggleAmenity(amenity.id, !on)}
              >
                {amenity.label}
              </button>
            );
          })}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Vídeo (YouTube / Vimeo)</Label>
            <Input
              value={localMedia.video_url}
              placeholder="https://www.youtube.com/watch?v=…"
              onChange={(e) => patchMedia({ ...localMedia, video_url: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Visita virtual (Matterport / URL)</Label>
            <Input
              value={localMedia.tour_url}
              placeholder="https://my.matterport.com/show/?m=…"
              onChange={(e) => patchMedia({ ...localMedia, tour_url: e.target.value })}
            />
          </div>
        </div>
        <input type="hidden" name="media_json" value={JSON.stringify(localMedia)} readOnly />
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase text-gold-deep">Proprietário e CMI</p>
            <h3 className="mt-1 text-lg">Contrato de mediação</h3>
          </div>
          <Button type="button" variant="outline" size="sm" disabled={pending} onClick={generateDescription}>
            <Sparkles />
            Gerar descrição
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nome do proprietário</Label>
            <Input value={localOps.owner_name} onChange={(e) => patchOps({ ...localOps, owner_name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>NIF</Label>
            <Input value={localOps.owner_nif} onChange={(e) => patchOps({ ...localOps, owner_nif: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" value={localOps.owner_email} onChange={(e) => patchOps({ ...localOps, owner_email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Telefone</Label>
            <Input value={localOps.owner_phone} onChange={(e) => patchOps({ ...localOps, owner_phone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Tipo de contrato</Label>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={localOps.contract_type}
              onChange={(e) =>
                patchOps({
                  ...localOps,
                  contract_type: e.target.value as PropertyOps["contract_type"],
                })
              }
            >
              <option value="">Selecionar</option>
              <option value="exclusividade">Com exclusividade</option>
              <option value="sem_exclusividade">Sem exclusividade</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Comissão acordada (%)</Label>
            <Input
              type="number"
              min={0}
              step="0.1"
              value={localOps.commission_percent ?? ""}
              onChange={(e) =>
                patchOps({
                  ...localOps,
                  commission_percent: e.target.value === "" ? null : Number(e.target.value),
                })
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Validade do contrato</Label>
            <Input
              type="date"
              value={localOps.contract_expires_at?.slice(0, 10) ?? ""}
              onChange={(e) =>
                patchOps({
                  ...localOps,
                  contract_expires_at: e.target.value ? `${e.target.value}T00:00:00.000Z` : null,
                })
              }
            />
          </div>
        </div>
        <input type="hidden" name="ops_json" value={JSON.stringify(localOps)} readOnly />
      </section>

      <section className="space-y-4">
        <p className="text-xs uppercase text-gold-deep">Arquivo digital</p>
        <h3 className="text-lg">Documentos do imóvel</h3>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <select
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            value={docKind}
            onChange={(e) => setDocKind(e.target.value as DocumentKindId)}
          >
            {documentKinds.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
          <Input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={(e) => setDocFile(e.target.files?.[0] ?? null)} />
          <Button type="button" variant="outline" onClick={() => void uploadDocument()}>
            <FileText />
            Arquivar
          </Button>
        </div>
        <div className="space-y-2">
          {documents.length === 0 && <p className="text-xs text-muted-foreground">Ainda sem documentos privados.</p>}
          {documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate">{doc.caption || "Documento"}</span>
              <Button type="button" size="sm" variant="outline" onClick={() => void openDocument(doc.id)}>
                Descarregar
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase text-gold-deep">Propostas</p>
            <h3 className="mt-1 text-lg">Histórico de propostas</h3>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={addProposal}>
            <Plus />
            Nova proposta
          </Button>
        </div>
        {localOps.proposals.length === 0 && <p className="text-xs text-muted-foreground">Sem propostas registadas.</p>}
        {localOps.proposals.map((p) => (
          <div key={p.id} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-4">
            <div className="space-y-1">
              <Label>Valor oferecido (€)</Label>
              <Input
                type="number"
                value={p.amount}
                onChange={(e) => updateProposal(p.id, { amount: Number(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-1">
              <Label>Contraproposta (€)</Label>
              <Input
                type="number"
                value={p.counter_amount ?? ""}
                onChange={(e) =>
                  updateProposal(p.id, { counter_amount: e.target.value === "" ? null : Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Estado</Label>
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={p.status}
                onChange={(e) => updateProposal(p.id, { status: e.target.value as PropertyProposal["status"] })}
              >
                {proposalStatuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => patchOps({ ...localOps, proposals: localOps.proposals.filter((x) => x.id !== p.id) })}
              >
                <Trash2 />
                Remover
              </Button>
            </div>
            <div className="space-y-1 sm:col-span-4">
              <Label>Nota</Label>
              <Input value={p.note} onChange={(e) => updateProposal(p.id, { note: e.target.value })} />
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Share2 className="size-4 text-gold-deep" />
          <div>
            <p className="text-xs uppercase text-gold-deep">Redes sociais</p>
            <h3 className="text-lg">Gerador de conteúdos</h3>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {socialPlatforms.map((p) => (
            <Button
              key={p.id}
              type="button"
              size="sm"
              variant={socialPlatform === p.id ? "default" : "outline"}
              onClick={() => setSocialPlatform(p.id)}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <Button type="button" variant="outline" disabled={pending} onClick={generateSocial}>
          <Sparkles />
          Gerar texto para {socialPlatforms.find((p) => p.id === socialPlatform)?.label}
        </Button>
        {socialText && (
          <div className="space-y-2">
            <Textarea value={socialText} onChange={(e) => setSocialText(e.target.value)} rows={6} />
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(socialText);
                toast.success("Texto copiado.");
              }}
            >
              <Copy />
              Copiar
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
