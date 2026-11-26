import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  APP_ROLES,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  hasRole,
  staffDirectoryOptions,
  staffIdentityOptions,
  type AppRole,
} from "@/lib/auth";
import { deleteStaffAccount, createStaffAccount, removeStaffRole, setStaffRole } from "@/lib/staff.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/backoffice/equipa")({
  head: () => ({
    meta: [
      { title: "Equipa e papéis — Sérgio Silva Imobiliária" },
      {
        name: "description",
        content: "Gerir quem acede à área da equipa e com que papel.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Equipa e papéis — Sérgio Silva Imobiliária" },
      {
        property: "og:description",
        content: "Gerir quem acede à área da equipa e com que papel.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    const me = await context.queryClient.ensureQueryData(staffIdentityOptions());
    if (hasRole(me.roles, "admin")) {
      await context.queryClient.ensureQueryData(staffDirectoryOptions());
    }
  },
  component: TeamPage,
});

function TeamPage() {
  const { data: me } = useSuspenseQuery(staffIdentityOptions());

  if (!hasRole(me.roles, "admin")) {
    return (
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle>Acesso limitado</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Só um administrador pode gerir a equipa e os papéis. Se precisa desta página, peça a
          um administrador para lhe atribuir o papel de administrador.
        </CardContent>
      </Card>
    );
  }

  return <TeamDirectory />;
}

function TeamDirectory() {
  const { data: directory } = useSuspenseQuery(staffDirectoryOptions());
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function addAccount(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const form = e.currentTarget; const fd = new FormData(form); setBusy(true); try { await createStaffAccount({data:{name:String(fd.get("name")),email:String(fd.get("email")),password:String(fd.get("password")),role:"agente"}}); toast.success("Conta adicionada."); form.reset(); await queryClient.invalidateQueries(); } catch(e) { toast.error(e instanceof Error?e.message:"Não foi possível adicionar."); } finally {setBusy(false);} }

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["staff", "directory"] });

  const addRole = useMutation({
    mutationFn: (input: { userId: string; role: AppRole }) => setStaffRole({ data: input }),
    onSuccess: () => {
      toast.success("Papel atribuído.");
      void invalidate();
    },
    onError: () => toast.error("Não foi possível atribuir o papel."),
  });

  const dropRole = useMutation({
    mutationFn: (input: { userId: string; role: AppRole }) => removeStaffRole({ data: input }),
    onSuccess: () => {
      toast.success("Papel removido.");
      void invalidate();
    },
    onError: () => toast.error("Não foi possível remover o papel."),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl">Equipa e papéis</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Quem entra na área da equipa e o que pode fazer. Cada alteração fica registada no
          histórico de auditoria.
        </p>
      </div>

      <form onSubmit={addAccount} className="grid gap-4 rounded-md border border-border bg-card p-6 sm:grid-cols-3"><div className="space-y-2"><Label htmlFor="name">Nome</Label><Input name="name" id="name" required/></div><div className="space-y-2"><Label htmlFor="team-email">Email</Label><Input name="email" id="team-email" type="email" required/></div><div className="space-y-2"><Label htmlFor="initial-password">Palavra-passe inicial</Label><Input name="password" id="initial-password" type="password" minLength={8} required/></div><Button disabled={busy||directory.filter(p=>p.roles.length>0).length>=3}>Adicionar pessoa à equipa</Button><p className="text-sm text-muted-foreground sm:col-span-2">Máximo 3 pessoas. Contas adicionadas apenas pelo administrador.</p></form>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {APP_ROLES.map((role) => (
          <Card key={role} className="shadow-soft">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{ROLE_LABELS[role]}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {ROLE_DESCRIPTIONS[role]}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        {directory.map((person) => (
          <Card key={person.userId} className="shadow-soft">
            <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {person.displayName ?? `Conta ${person.userId.slice(0, 8)}`}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {person.jobTitle ?? "Membro da equipa"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {person.roles.length === 0 ? (
                  <Badge variant="secondary" className="text-xs">
                    Sem papel
                  </Badge>
                ) : null}

                <Button variant="outline" size="sm" onClick={async()=>{if(!window.confirm("Remover esta conta e o seu acesso à área reservada?"))return;try{await deleteStaffAccount({data:{userId:person.userId}});await invalidate();toast.success("Conta removida.");}catch(e){toast.error(e instanceof Error?e.message:"Não foi possível remover.");}}}>Remover conta</Button>
                {APP_ROLES.map((role) => {
                  const active = hasRole(person.roles, role);
                  return (
                    <Button
                      key={role}
                      size="sm"
                      variant={active ? "default" : "outline"}
                      disabled={addRole.isPending || dropRole.isPending}
                      onClick={() => {
                        if (active) {
                          dropRole.mutate({ userId: person.userId, role });
                        } else {
                          addRole.mutate({ userId: person.userId, role });
                        }
                      }}
                    >
                      {ROLE_LABELS[role]}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
