import { useEffect, useState, useTransition } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell, KeyRound, Save, Shield, UserRound } from "lucide-react";
import { toast } from "sonner";
import { initialsFromName } from "@/lib/activity-labels";
import { ROLE_LABELS, type AppRole } from "@/lib/roles";
import { preferenceCopy, type StaffPreferences } from "@/lib/staff-preferences";
import {
  getMyAccount,
  updateMyPassword,
  updateMyPreferences,
  updateMyProfile,
} from "@/lib/profile.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function BoAccount({ roles }: { roles: AppRole[] }) {
  const cache = useQueryClient();
  const load = useServerFn(getMyAccount);
  const saveProfile = useServerFn(updateMyProfile);
  const savePrefs = useServerFn(updateMyPreferences);
  const savePassword = useServerFn(updateMyPassword);

  const account = useQuery({
    queryKey: ["staff", "account"],
    queryFn: () => load(),
  });

  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [prefs, setPrefs] = useState<StaffPreferences | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pendingProfile, startProfile] = useTransition();
  const [pendingPrefs, startPrefs] = useTransition();
  const [pendingPassword, startPassword] = useTransition();

  useEffect(() => {
    if (!account.data) return;
    setName(account.data.profile?.display_name ?? "");
    setTitle(account.data.profile?.job_title ?? "");
    setPhone(account.data.profile?.phone ?? "");
    setPrefs(account.data.preferences);
  }, [account.data]);

  const display = name.trim() || account.data?.profile?.display_name || "Equipa";
  const initials = initialsFromName(display);
  const roleLabels = roles.map((r) => ROLE_LABELS[r]).join(" · ");

  function onSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    startProfile(async () => {
      try {
        await saveProfile({
          data: {
            display_name: name.trim(),
            job_title: title.trim(),
            phone: phone.trim(),
          },
        });
        toast.success("Perfil atualizado.");
        void cache.invalidateQueries({ queryKey: ["staff"] });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível guardar.");
      }
    });
  }

  function togglePref(key: keyof StaffPreferences) {
    if (!prefs) return;
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    startPrefs(async () => {
      try {
        await savePrefs({ data: next });
        toast.success("Preferência guardada.");
        void cache.invalidateQueries({ queryKey: ["staff", "account"] });
      } catch (error) {
        setPrefs(prefs);
        toast.error(error instanceof Error ? error.message : "Não foi possível guardar.");
      }
    });
  }

  function onSavePassword(e: React.FormEvent) {
    e.preventDefault();
    startPassword(async () => {
      try {
        await savePassword({ data: { password, confirm } });
        setPassword("");
        setConfirm("");
        toast.success("Palavra-passe atualizada.");
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Não foi possível atualizar.");
      }
    });
  }

  if (account.isPending || !prefs) {
    return <p className="text-sm text-muted-foreground">A carregar o seu perfil…</p>;
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-md border border-border bg-[linear-gradient(135deg,var(--gold-soft)_0%,var(--background)_45%,var(--secondary)_100%)] px-6 py-8 shadow-soft sm:px-8">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 10% 20%, oklch(0.78 0.078 85 / 30%) 0, transparent 40%), radial-gradient(circle at 90% 0%, oklch(0.93 0.035 87 / 70%) 0, transparent 35%)",
          }}
        />
        <div className="relative flex flex-wrap items-center gap-5">
          <div className="flex size-20 items-center justify-center rounded-full border border-gold/40 bg-card font-display text-2xl text-gold-deep shadow-soft">
            {initials}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-gold-deep">A sua conta</p>
            <h1 className="mt-2 font-display text-4xl leading-tight">{display}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {account.data?.email ?? "Sem email"}
              {roleLabels ? ` · ${roleLabels}` : ""}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section id="perfil" className="scroll-mt-28 rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-2">
            <UserRound className="size-4 text-gold-deep" />
            <h2 className="font-display text-2xl">Perfil</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Como aparece para a equipa nas atividades, contactos e atribuições.
          </p>
          <form onSubmit={onSaveProfile} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="profile-name">Nome completo</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-title">Cargo / função</Label>
              <Input
                id="profile-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Consultor imobiliário"
                autoComplete="organization-title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-phone">Telefone</Label>
              <Input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="927 000 000"
                autoComplete="tel"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="profile-email">Email de acesso</Label>
              <Input id="profile-email" value={account.data?.email ?? ""} disabled readOnly />
              <p className="text-xs text-muted-foreground">
                O email de entrada é gerido pelo administrador da conta.
              </p>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="bg-gold text-accent-foreground hover:bg-gold-soft" disabled={pendingProfile}>
                <Save />
                {pendingProfile ? "A guardar…" : "Guardar perfil"}
              </Button>
            </div>
          </form>
        </section>

        <section className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-gold-deep" />
            <h2 className="font-display text-2xl">Segurança</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Atualize a palavra-passe desta conta. Use pelo menos 8 caracteres.
          </p>
          <form onSubmit={onSavePassword} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">Nova palavra-passe</Label>
              <Input
                id="new-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmar palavra-passe</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <Button type="submit" variant="outline" disabled={pendingPassword || password.length < 8}>
              <Shield />
              {pendingPassword ? "A atualizar…" : "Atualizar palavra-passe"}
            </Button>
          </form>
        </section>
      </div>

      <section id="preferencias" className="scroll-mt-28 rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-gold-deep" />
              <h2 className="font-display text-2xl">Preferências</h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Escolha como quer ser avisado e como prefere trabalhar na área da equipa.
            </p>
          </div>
          {pendingPrefs && <p className="text-xs text-muted-foreground">A guardar…</p>}
        </div>
        <ul className="mt-6 divide-y divide-border rounded-md border border-border">
          {preferenceCopy.map((item) => {
            const on = prefs[item.key];
            return (
              <li key={item.key} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
                <div className="min-w-0 max-w-xl">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  disabled={pendingPrefs}
                  onClick={() => togglePref(item.key)}
                  className={`relative h-8 w-14 shrink-0 rounded-full border transition-colors ${
                    on ? "border-gold bg-gold" : "border-border bg-secondary"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 size-6 rounded-full bg-card shadow-soft transition-transform ${
                      on ? "translate-x-6" : "translate-x-0.5"
                    }`}
                  />
                  <span className="sr-only">{on ? "Ativo" : "Inativo"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
