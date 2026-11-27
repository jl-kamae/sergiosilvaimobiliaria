import { useEffect, useState, useTransition } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { preferenceCopy, type StaffPreferences } from "@/lib/staff-preferences";
import { getMyAccount, updateMyPreferences } from "@/lib/profile.functions";
import { BoToggle } from "@/components/bo-toggle";

export function BoPreferences() {
  const cache = useQueryClient();
  const load = useServerFn(getMyAccount);
  const savePrefs = useServerFn(updateMyPreferences);

  const account = useQuery({
    queryKey: ["staff", "account"],
    queryFn: () => load(),
  });

  const [prefs, setPrefs] = useState<StaffPreferences | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!account.data) return;
    setPrefs(account.data.preferences);
  }, [account.data]);

  function togglePref(key: keyof StaffPreferences) {
    if (!prefs) return;
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    start(async () => {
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

  if (account.isPending || !prefs) {
    return <p className="text-sm text-muted-foreground">A carregar preferências…</p>;
  }

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-md border border-border bg-[linear-gradient(135deg,var(--gold-soft)_0%,var(--background)_48%,var(--secondary)_100%)] px-6 py-8 shadow-soft sm:px-8">
        <div className="relative">
          <p className="text-xs uppercase tracking-[0.18em] text-gold-deep">A sua conta</p>
          <h1 className="mt-3 font-display text-4xl leading-tight">Preferências</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Escolha como quer ser avisado e como prefere trabalhar na área da equipa.
          </p>
        </div>
      </section>

      <section className="rounded-md border border-border bg-card p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell className="size-4 text-gold-deep" />
            <h2 className="font-display text-2xl">Alertas e experiência</h2>
          </div>
          {pending && <p className="text-xs text-muted-foreground">A guardar…</p>}
        </div>
        <ul className="mt-6 divide-y divide-border rounded-md border border-border">
          {preferenceCopy.map((item) => {
            const on = prefs[item.key];
            return (
              <li key={item.key} className="flex flex-wrap items-center justify-between gap-4 px-4 py-4">
                <div className="min-w-0 max-w-xl">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
                <BoToggle
                  on={on}
                  disabled={pending}
                  label={item.title}
                  onClick={() => togglePref(item.key)}
                />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
