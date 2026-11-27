import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { LockKeyhole, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandLockup } from "@/components/brand/brand-mark";
import { getStaffIdentity } from "@/lib/staff.functions";
import { requestPasswordReset } from "@/lib/password-reset.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrada da equipa — Sérgio Silva Imobiliária" },
      {
        name: "description",
        content: "Entrada exclusivamente reservada à equipa autorizada da Sérgio Silva Imobiliária.",
      },
      { property: "og:title", content: "Entrada da equipa — Sérgio Silva Imobiliária" },
      { property: "og:description", content: "Acesso reservado à equipa autorizada." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const identity = await getStaffIdentity();
      if (!identity.roles.length) {
        await supabase.auth.signOut();
        throw new Error("Sem acesso");
      }
      await navigate({ to: "/backoffice", replace: true });
    } catch {
      toast.error("Não foi possível entrar. Confirme os dados e o acesso da sua conta à equipa.");
    } finally {
      setBusy(false);
    }
  }

  async function recover() {
    if (!email) {
      toast.error("Indique primeiro o seu email.");
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset({
        data: {
          email,
          redirectTo: `${window.location.origin}/reset-password`,
        },
      });
      toast.success("Se a conta existir, receberá um email de recuperação.");
    } catch {
      toast.error("Não foi possível enviar a recuperação. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary px-5 py-12">
      <div className="w-full max-w-md">
        <BrandLockup className="mb-12 flex items-center justify-center gap-3" />
        <div className="rounded-md border border-border bg-card p-8 shadow-soft">
          <LockKeyhole className="mb-5 size-8 text-gold-deep" />
          <h1 className="text-3xl">Entrada da equipa</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Acesso exclusivo às pessoas adicionadas pela imobiliária.
          </p>
          <form onSubmit={submit} className="mt-7 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Palavra-passe</Label>
              <Input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button className="w-full" disabled={busy}>
              {busy ? "A entrar…" : "Entrar"}
            </Button>
          </form>
          <Button variant="link" className="mt-3 w-full" onClick={recover} disabled={busy}>
            Esqueci a palavra-passe
          </Button>
        </div>
        <Button asChild variant="link" className="mt-5 w-full">
          <Link to="/">
            <ArrowLeft />
            Voltar ao site
          </Link>
        </Button>
      </div>
    </main>
  );
}
