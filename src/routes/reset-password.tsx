import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "@/components/brand/brand-mark";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Definir nova palavra-passe — Sérgio Silva Imobiliária" },
      {
        name: "description",
        content: "Defina uma nova palavra-passe para a sua conta da equipa.",
      },
      { name: "robots", content: "noindex" },
      {
        property: "og:title",
        content: "Definir nova palavra-passe — Sérgio Silva Imobiliária",
      },
      {
        property: "og:description",
        content: "Defina uma nova palavra-passe para a sua conta da equipa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) {
      setReady(true);
      return;
    }
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (password.length < 8) {
      toast.error("A palavra-passe tem de ter pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirm) {
      toast.error("As palavras-passe não coincidem.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error("Não foi possível atualizar. Abra de novo o link que enviámos por email.");
      return;
    }
    toast.success("Palavra-passe atualizada.");
    void navigate({ to: "/backoffice", replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <BrandMark className="mx-auto h-14 w-auto" />

        {ready ? (
          <form className="mt-8 space-y-4" onSubmit={onSubmit}>
            <h1 className="text-3xl">Definir nova palavra-passe</h1>
            <p className="text-sm text-muted-foreground">
              Escolha uma palavra-passe com pelo menos 8 caracteres.
            </p>
            <div className="space-y-2">
              <Label htmlFor="password">Nova palavra-passe</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Repetir palavra-passe</Label>
              <Input
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "A guardar…" : "Guardar palavra-passe"}
            </Button>
          </form>
        ) : (
          <div className="mt-8 rounded-xl border border-border bg-card p-6 text-center shadow-soft">
            <h1 className="text-2xl">Link inválido</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Abra o link de reposição que enviámos para o seu email. Se já passou tempo
              suficiente, peça um novo.
            </p>
            <Button className="mt-6 w-full" variant="outline" onClick={() => navigate({ to: "/auth" })}>
              Voltar ao início de sessão
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
