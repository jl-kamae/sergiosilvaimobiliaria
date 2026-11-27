import { useState } from "react";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, Circle, NotebookPen, Phone, Users } from "lucide-react";
import { addLeadNote, addLeadTask, getLeadCrm, toggleLeadTask } from "@/lib/crm.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const crmOptions = (leadId: string) =>
  queryOptions({
    queryKey: ["bo", "crm", leadId],
    queryFn: () => getLeadCrm({ data: { leadId } }),
  });

export function BoLeadCrm({ leadId }: { leadId: string }) {
  const cache = useQueryClient();
  const { data, isPending } = useQuery(crmOptions(leadId));
  const addNote = useServerFn(addLeadNote);
  const addTask = useServerFn(addLeadTask);
  const toggle = useServerFn(toggleLeadTask);
  const [kind, setKind] = useState<"nota" | "chamada" | "reuniao">("nota");
  const [note, setNote] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  const saveNote = useMutation({
    mutationFn: async () => {
      await addNote({ data: { leadId, kind, note } });
    },
    onSuccess: () => {
      toast.success("Interação registada.");
      setNote("");
      void cache.invalidateQueries({ queryKey: ["bo", "crm", leadId] });
    },
    onError: (e) => toast.error(e.message),
  });

  const saveTask = useMutation({
    mutationFn: async () => {
      await addTask({
        data: {
          leadId,
          title: taskTitle,
          dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        },
      });
    },
    onSuccess: () => {
      toast.success("Tarefa criada.");
      setTaskTitle("");
      setDueDate("");
      void cache.invalidateQueries({ queryKey: ["bo", "crm", leadId] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="sm:col-span-2 space-y-6 border-t border-border pt-6">
      <div>
        <p className="text-xs uppercase text-gold-deep">CRM</p>
        <h3 className="mt-1 text-lg">Histórico de interações</h3>
      </div>

      <div className="grid gap-4 rounded-md border border-border bg-paper p-4 sm:grid-cols-[1fr_auto]">
        <div className="space-y-3 sm:col-span-2">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["nota", "Nota", NotebookPen],
                ["chamada", "Chamada", Phone],
                ["reuniao", "Reunião", Users],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setKind(id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs ${
                  kind === id ? "border-gold bg-gold-soft" : "border-border"
                }`}
              >
                <Icon className="size-3.5" />
                {label}
              </button>
            ))}
          </div>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Resumo da conversa, próximo passo, acordos…"
          />
        </div>
        <Button
          type="button"
          className="sm:col-start-2"
          disabled={!note.trim() || saveNote.isPending}
          onClick={() => saveNote.mutate()}
        >
          Registar
        </Button>
      </div>

      <div className="grid gap-4 rounded-md border border-border bg-paper p-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label>Nova tarefa</Label>
          <Input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Ex.: Ligar amanhã de manhã" />
        </div>
        <div className="space-y-2">
          <Label>Prazo (opcional)</Label>
          <Input type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div className="flex items-end">
          <Button
            type="button"
            variant="outline"
            disabled={!taskTitle.trim() || saveTask.isPending}
            onClick={() => saveTask.mutate()}
          >
            Adicionar tarefa
          </Button>
        </div>
      </div>

      {isPending ? (
        <p className="text-sm text-muted-foreground">A carregar histórico…</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <section>
            <h4 className="mb-3 text-sm font-medium">Notas recentes</h4>
            <ul className="space-y-3">
              {(data?.notes.length ?? 0) === 0 && (
                <li className="text-xs text-muted-foreground">Ainda sem interações registadas.</li>
              )}
              {data?.notes.map((item) => (
                <li key={item.id} className="rounded-md border border-border bg-card p-3 text-sm">
                  <p className="whitespace-pre-wrap leading-relaxed">{item.note}</p>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {item.author_name} · {new Date(item.created_at).toLocaleString("pt-PT")}
                  </p>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h4 className="mb-3 text-sm font-medium">Tarefas</h4>
            <ul className="space-y-3">
              {(data?.tasks.length ?? 0) === 0 && (
                <li className="text-xs text-muted-foreground">Sem tarefas pendentes.</li>
              )}
              {data?.tasks.map((task) => (
                <li key={task.id} className="flex items-start gap-3 rounded-md border border-border bg-card p-3">
                  <button
                    type="button"
                    className="mt-0.5 text-gold-deep"
                    aria-label={task.done ? "Reabrir tarefa" : "Concluir tarefa"}
                    onClick={() =>
                      void toggle({ data: { id: task.id, done: !task.done } }).then(() =>
                        cache.invalidateQueries({ queryKey: ["bo", "crm", leadId] }),
                      )
                    }
                  >
                    {task.done ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}
                  </button>
                  <div className="min-w-0">
                    <p className={`text-sm ${task.done ? "text-muted-foreground line-through" : ""}`}>{task.title}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {task.due_date ? `Até ${new Date(task.due_date).toLocaleString("pt-PT")} · ` : ""}
                      {task.assignee_name ?? "Equipa"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
