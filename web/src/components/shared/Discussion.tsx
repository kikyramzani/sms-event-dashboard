"use client";

import { useMemo, useState } from "react";
import { Send } from "lucide-react";
import { Avatar, Button, EmptyState } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/Field";
import { useStore } from "@/lib/store";
import { timeAgo } from "@/lib/format";

/** Renders "@Nama" mentions in bold brand color. */
function withMentions(text: string, names: string[]) {
  if (names.length === 0) return text;
  const pattern = new RegExp(`(@(?:${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}))`, "g");
  return text.split(pattern).map((part, i) =>
    part.startsWith("@") && names.includes(part.slice(1)) ? <b key={i} className="text-brand">{part}</b> : <span key={i}>{part}</span>,
  );
}

export function Discussion({ targetId, canComment }: { targetId: string; canComment: boolean }) {
  const comments = useStore((s) => s.comments);
  const activity = useStore((s) => s.activity);
  const users = useStore((s) => s.users);
  const addComment = useStore((s) => s.addComment);
  const [text, setText] = useState("");
  const now = new Date();
  const firstNames = useMemo(() => users.map((u) => u.name.split(" ")[0]), [users]);

  const timeline = useMemo(() => {
    const c = comments.filter((x) => x.targetId === targetId).map((x) => ({ ...x, kind: "comment" as const }));
    const a = activity.filter((x) => x.targetId === targetId).map((x) => ({ ...x, kind: "activity" as const }));
    return [...c, ...a].sort((x, y) => y.at.localeCompare(x.at));
  }, [comments, activity, targetId]);

  const submit = () => {
    if (!text.trim()) return;
    addComment(targetId, text);
    setText("");
  };

  return (
    <div className="grid gap-4">
      {canComment ? (
        <div className="grid gap-2">
          <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Tulis komentar… ketik @nama untuk menandai rekan"
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(); }} aria-label="Komentar" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {firstNames.slice(0, 6).map((n) => (
                <button key={n} type="button" onClick={() => setText((t) => `${t}${t && !t.endsWith(" ") ? " " : ""}@${n} `)}
                  className="rounded-full bg-sunken px-2 py-0.5 text-[11px] font-semibold text-ink-2 hover:bg-brand-soft hover:text-brand">@{n}</button>
              ))}
            </div>
            <Button variant="primary" size="sm" onClick={submit} disabled={!text.trim()}><Send className="size-3.5" /> Kirim</Button>
          </div>
        </div>
      ) : null}
      {timeline.length === 0 ? (
        <EmptyState title="Belum ada diskusi" hint="Komentar dan riwayat perubahan item ini akan muncul di sini." />
      ) : (
        <ul className="grid gap-3">
          {timeline.map((t) => {
            const u = users.find((x) => x.id === t.userId);
            return t.kind === "comment" ? (
              <li key={t.id} className="flex gap-3">
                <Avatar name={u?.name} size={30} />
                <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-sunken px-3.5 py-2.5">
                  <p className="text-xs"><b>{u?.name ?? "?"}</b> <span className="text-muted">· {timeAgo(t.at, now)}</span></p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-2">{withMentions(t.text, firstNames)}</p>
                </div>
              </li>
            ) : (
              <li key={t.id} className="flex items-center gap-3 pl-2 text-xs text-muted">
                <span className="size-1.5 rounded-full bg-line-2" aria-hidden="true" />
                <span><b className="text-ink-2">{u?.name.split(" ")[0] ?? "Sistem"}</b> {t.text} · {timeAgo(t.at, now)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
