import { useRef, useState } from "react";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Plus, Search, Save, Pencil, Upload, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getBoData, saveBoRecord, addPropertyPhoto, removePropertyPhoto } from "@/lib/bo.functions";
import { fields, labels, type Resource } from "@/lib/bo-models";
import { supabase } from "@/integrations/supabase/client";
import { AgendaCalendar } from "@/components/agenda-calendar";
import { SiteImages } from "@/components/site-images";
import { BoLeadsFunnel } from "@/components/bo-leads-funnel";
import { BoPropertyExtras } from "@/components/bo-property-extras";
import { extractOps } from "@/lib/property-ops";

export const boOptions = (resource: Resource) =>
  queryOptions({
    queryKey: ["bo", resource],
    queryFn: async () => {
      const result = await getBoData({ data: { resource } });
      return { ...result, rows: JSON.parse(result.rowsJson) as Record<string, unknown>[] };
    },
  });

export function BoWorkspace({ resource }: { resource: Resource }) {
  const { data } = useSuspenseQuery(boOptions(resource));
  const cache = useQueryClient();
  const save = useServerFn(saveBoRecord);
  const photoSave = useServerFn(addPropertyPhoto);
  const photoRemove = useServerFn(removePropertyPhoto);
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState<Record<string, unknown> | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [contactsView, setContactsView] = useState<"lista" | "funil">("funil");
  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);

  const mutation = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      const id =
        typeof edit?.["id"] === "string" || typeof edit?.["id"] === "number" ? String(edit["id"]) : undefined;
      const result = await save({ data: { resource, ...(id ? { id } : {}), values } });
      if (resource === "imoveis") {
        for (const [index, file] of files.entries()) {
          const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
          const path = `${result.id}/${crypto.randomUUID()}.${ext}`;
          const upload = await supabase.storage.from("property-photos").upload(path, file);
          if (upload.error) throw new Error("Imóvel guardado, mas o envio das fotografias falhou.");
          await photoSave({
            data: {
              propertyId: result.id,
              path,
              caption: file.name,
              primary:
                index === 0 &&
                !(
                  Array.isArray(edit?.["property_media"]) &&
                  (edit["property_media"] as { url: string; kind?: string }[]).some(
                    (m) => m.kind !== "documento" && !m.url.includes("picsum.photos"),
                  )
                ),
              order: index,
            },
          });
        }
      }
      return result;
    },
    onSuccess: () => {
      toast.success("Guardado com sucesso.");
      setEdit(null);
      setFiles([]);
      void cache.invalidateQueries();
    },
    onError: (e) => toast.error(e.message),
  });

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values: Record<string, unknown> = {};
    for (const field of fields[resource]) {
      const raw = fd.get(field.key);
      values[field.key] =
        field.type === "checkbox"
          ? raw === "on"
          : field.type === "number"
            ? raw === ""
              ? null
              : Number(raw)
            : raw === "" && ["property_id", "lead_id"].includes(field.key)
              ? null
              : raw;
      if (field.type === "datetime-local" && raw) values[field.key] = new Date(String(raw)).toISOString();
    }
    if (resource === "imoveis") {
      const opsJson = fd.get("ops_json");
      if (typeof opsJson === "string" && opsJson) {
        try {
          values["ops"] = JSON.parse(opsJson);
        } catch {
          values["ops"] = edit?.["ops"] ?? extractOps(edit?.["features"]);
        }
      } else if (edit?.["ops"]) {
        values["ops"] = edit["ops"];
      }
      const publicFeatures = Array.isArray(edit?.["features"])
        ? edit["features"].filter((f) => typeof f === "string")
        : [];
      values["features"] = publicFeatures;
    }
    mutation.mutate(values);
  }

  const rows = data.rows.filter((row) => JSON.stringify(row).toLowerCase().includes(search.toLowerCase()));
  const defaults: Record<string, unknown> = {
    property_type: "apartamento",
    operation: "venda",
    status: resource === "contactos" ? "novo" : resource === "agenda" ? "pendente" : "rascunho",
    rooms: "T3",
    council: "Guarda",
    district: "Guarda",
    source: "telefone",
    consent: false,
    published: false,
  };
  const rowTitle = (row: Record<string, unknown>) =>
    String(
      row["title"] ??
        row["name"] ??
        row["company_name"] ??
        (row["properties"] as { title?: string } | null)?.title ??
        "Visita",
    );

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase text-gold-deep">Espaço de trabalho</p>
          <h1 className="mt-2 text-4xl">{labels[resource]}</h1>
        </div>
        <Button
          onClick={() => {
            setEdit(resource === "definicoes" ? (data.rows[0] ?? {}) : { ...defaults });
            setFiles([]);
          }}
        >
          <Plus />
          {resource === "definicoes"
            ? "Editar o site público"
            : resource === "agenda"
              ? "Marcar visita"
              : resource === "imoveis"
                ? "Novo imóvel"
                : resource === "contactos"
                  ? "Novo contacto"
                  : "Novo conteúdo"}
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Pesquisar…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {resource === "contactos" && (
          <div className="inline-flex rounded-md border border-border p-1">
            <Button size="sm" variant={contactsView === "funil" ? "default" : "ghost"} onClick={() => setContactsView("funil")}>
              <LayoutGrid />
              Funil
            </Button>
            <Button size="sm" variant={contactsView === "lista" ? "default" : "ghost"} onClick={() => setContactsView("lista")}>
              <List />
              Lista
            </Button>
          </div>
        )}
      </div>

      {resource === "definicoes" && <SiteImages row={data.rows[0]} />}
      {resource === "agenda" && (
        <AgendaCalendar
          rows={rows}
          title={rowTitle}
          onNew={(d) => {
            setEdit({ ...defaults, scheduled_at: d.toISOString() });
            setFiles([]);
          }}
          onEdit={(row) => {
            setEdit(row);
            setFiles([]);
          }}
        />
      )}

      {resource === "contactos" && contactsView === "funil" && (
        <BoLeadsFunnel
          rows={rows as { id: string; name: string; status: string; email?: string | null; phone?: string | null; message?: string | null; source?: string | null }[]}
          onEdit={(row) => {
            setEdit(row);
            setFiles([]);
          }}
        />
      )}

      {resource !== "agenda" && !(resource === "contactos" && contactsView === "funil") && (
        <div className="overflow-hidden rounded-md border border-border bg-card">
          {rows.length === 0 ? (
            <p className="p-12 text-center text-muted-foreground">Ainda não há registos.</p>
          ) : (
            rows.map((row) => (
              <div
                key={String(row["id"])}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5 last:border-0"
              >
                <div className="min-w-0">
                  <p className="font-medium">{rowTitle(row)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {String(row["reference"] ?? row["email"] ?? row["slug"] ?? row["phone"] ?? "")}{" "}
                    {row["status"] ? ` · ${String(row["status"])}` : ""}
                    {typeof row["price"] === "number" ? ` · ${row["price"].toLocaleString("pt-PT")} €` : ""}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEdit(row);
                    setFiles([]);
                  }}
                >
                  <Pencil />
                  Editar
                </Button>
              </div>
            ))
          )}
        </div>
      )}

      {data.audit.length > 0 && (
        <section className="mt-12 border-t border-border pt-7">
          <h2 className="text-2xl">Atividade recente</h2>
          <div className="mt-4 space-y-3">
            {data.audit.slice(0, 8).map((event) => (
              <div key={event.id} className="flex justify-between gap-3 text-xs text-muted-foreground">
                <span>{event.action}</span>
                <span>{new Date(event.created_at).toLocaleString("pt-PT")}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <Dialog
        open={edit !== null}
        onOpenChange={(open) => {
          if (!open) setEdit(null);
        }}
      >
        <DialogContent className="max-h-[90svh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-md">
          <DialogTitle>
            {edit?.["id"] ? "Editar" : "Novo registo"} · {labels[resource]}
          </DialogTitle>
          <DialogDescription>Os dados ficam guardados na área reservada.</DialogDescription>
          <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
            {fields[resource].map((field) => {
              let value = edit?.[field.key] ?? "";
              if (field.type === "datetime-local" && value) {
                const date = new Date(String(value));
                value = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
              }
              const choices =
                field.key === "property_id"
                  ? data.properties.map((p) => ({ id: p.id, label: p.title }))
                  : field.key === "lead_id"
                    ? data.leads.map((p) => ({ id: p.id, label: p.name }))
                    : null;
              return (
                <div
                  key={`${String(edit?.["id"])}-${field.key}`}
                  className={field.type === "textarea" ? "space-y-2 sm:col-span-2" : "space-y-2"}
                >
                  <Label htmlFor={field.key}>{field.label}</Label>
                  {field.type === "checkbox" ? (
                    <input
                      id={field.key}
                      name={field.key}
                      type="checkbox"
                      defaultChecked={value === true}
                      className="ml-3 size-4 accent-primary"
                    />
                  ) : choices ? (
                    <select
                      id={field.key}
                      name={field.key}
                      required={field.required}
                      defaultValue={String(value)}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="">Selecionar</option>
                      {choices.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : field.options ? (
                    <select
                      id={field.key}
                      name={field.key}
                      defaultValue={String(value || field.options[0])}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      {field.options.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <Textarea
                      id={field.key}
                      name={field.key}
                      defaultValue={String(value)}
                      rows={5}
                      ref={field.key === "description_pt" ? descriptionRef : undefined}
                    />
                  ) : (
                    <Input
                      id={field.key}
                      name={field.key}
                      type={field.type ?? "text"}
                      defaultValue={String(value)}
                      required={field.required}
                      min={field.type === "number" ? 0 : undefined}
                      step={field.type === "number" ? "any" : undefined}
                    />
                  )}
                </div>
              );
            })}

            {resource === "imoveis" &&
              Array.isArray(edit?.["property_media"]) &&
              (edit["property_media"] as { id: string; url: string; kind?: string }[])
                .filter((m) => m.kind !== "documento")
                .map((photo) => (
                  <div key={photo.id} className="flex items-center justify-between gap-3 text-sm sm:col-span-2">
                    <span>Fotografia</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        if (!window.confirm("Remover esta fotografia?")) return;
                        try {
                          await photoRemove({ data: { id: photo.id } });
                          setEdit({
                            ...edit,
                            property_media: (edit["property_media"] as { id: string }[]).filter((p) => p.id !== photo.id),
                          });
                          void cache.invalidateQueries();
                          toast.success("Fotografia removida.");
                        } catch {
                          toast.error("Não foi possível remover.");
                        }
                      }}
                    >
                      Remover fotografia
                    </Button>
                  </div>
                ))}

            {resource === "imoveis" && (
              <div className="sm:col-span-2">
                <Label htmlFor="photos" className="flex items-center gap-2">
                  <Upload className="size-4" />
                  Adicionar fotografias
                </Label>
                <Input
                  id="photos"
                  className="mt-2"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  {files.length} fotografias selecionadas · até 10 MB por fotografia
                </p>
              </div>
            )}

            {resource === "imoveis" && edit && (
              <BoPropertyExtras edit={edit} setEdit={setEdit} descriptionRef={descriptionRef} />
            )}

            <Button className="sm:col-span-2" disabled={mutation.isPending}>
              <Save />
              {mutation.isPending ? "A guardar…" : "Guardar"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
