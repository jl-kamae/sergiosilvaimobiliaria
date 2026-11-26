import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrandMark } from "@/components/brand/brand-mark";
import { COMPANY_NAME, TAGLINE } from "@/lib/brand";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Sérgio Silva Imobiliária" },
      {
        name: "description",
        content: "Área reservada à equipa da Sérgio Silva Imobiliária.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Entrar — Sérgio Silva Imobiliária" },
      {
        property: "og:description",
        content: "Área reservada à equipa da Sérgio Silva Imobiliária.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Mode = "entrar" | "criar";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmEmailSent, setConfirmEmailSent] = useState(false);

  useEffect(() => {
    let alive = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (alive && data.user) void navigate({ to: "/backoffice", replace: true });
    });
    return () => {
      alive = false;
    };
  }, [navigate]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      if (mode === "criar") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: name },
          },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (!data.session) {
          setConfirmEmailSent(true);
          return;
        }
        void navigate({ to: "/backoffice", replace: true });
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        toast.error("Não foi possível entrar. Confirme o email e a palavra-passe.");
        return;
      }
      void navigate({ to: "/backoffice", replace: true });
    } finally {
      setBusy(false);
    }
  }

  async function onForgotPassword() {
    if (!email) {
      toast.error("Escreva primeiro o seu email.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Enviámos um link para definir uma nova palavra-passe.");
  }

  async function onOAuth(provider: "google" | "lovable") {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error("Não foi possível entrar com esse fornecedor.");
      return;
    }
    if (result.redirected) return;
    void navigate({ to: "/backoffice", replace: true });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between bg-ink px-12 py-14 text-ink-foreground lg:flex">
        <BrandMark className="h-16 w-auto self-start opacity-95" />
        <div>
          <h1 className="max-w-md text-4xl leading-tight">{TAGLINE}</h1>
          <p className="mt-4 max-w-sm text-sm text-ink-foreground/70">
            Área reservada à equipa da {COMPANY_NAME}. Aqui gere o catálogo de imóveis, os
            contactos que chegam do site e o conteúdo publicado.
          </p>
        </div>
        <p className="text-xs text-ink-foreground/50">
          Acesso protegido. As ações importantes ficam registadas para consulta posterior.
        </p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark className="h-12 w-auto" />
          </div>

          {confirmEmailSent ? (
            <div className="rounded-xl border border-border bg-card p-6 shadow-soft">
              <h2 className="text-2xl">Confirme o seu email</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Enviámos um link de confirmação para <strong>{email}</strong>. Depois de o abrir,
                entre com a mesma palavra-passe.
              </p>
              <Button
                className="mt-6 w-full"
                variant="outline"
                onClick={() => {
                  setConfirmEmailSent(false);
                  setMode("entrar");
                }}
              >
                Voltar ao início de sessão
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 inline-flex rounded-lg border border-border bg-secondary p-1">
                {(["entrar", "criar"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMode(value)}
                    className={
                      mode === value
                        ? "rounded-md bg-card px-4 py-1.5 text-sm font-medium shadow-soft"
                        : "rounded-md px-4 py-1.5 text-sm font-medium text-muted-foreground"
                    }
                  >
                    {value === "entrar" ? "Entrar" : "Criar conta"}
                  </button>
                ))}
              </div>

              <h2 className="text-3xl">
                {mode === "entrar" ? "Bem-vindo de volta" : "Criar conta da equipa"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {mode === "entrar"
                  ? "Use o email e a palavra-passe da sua conta interna."
                  : "A primeira conta criada fica com o papel de administrador."}
              </p>

              <form className="mt-6 space-y-4" onSubmit={onSubmit}>
                {mode === "criar" ? (
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sérgio Silva"
                      autoComplete="name"
                      required
                    />
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nome@empresa.pt"
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Palavra-passe</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Pelo menos 8 caracteres"
                    autoComplete={mode === "entrar" ? "current-password" : "new-password"}
                    minLength={8}
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? "A processar…" : mode === "entrar" ? "Entrar" : "Criar conta"}
                </Button>

                {mode === "entrar" ? (
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="w-full text-center text-sm text-muted-foreground underline-offset-4 hover:underline"
                  >
                    Esqueci a palavra-passe
                  </button>
                ) : null}
              </form>

              <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                ou
                <span className="h-px flex-1 bg-border" />
              </div>

              <div className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-3"
                  style={{ backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" }}
                  onClick={() => onOAuth("google")}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width={18}
                    height={18}
                    aria-hidden="true"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.86 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  Continuar com Google
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-center gap-3"
                  onClick={() => onOAuth("lovable")}
                >
                  <LovableMark />
                  Continuar com Lovable
                </Button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
