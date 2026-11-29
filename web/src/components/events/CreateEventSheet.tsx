"use client";

import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/primitives";
import { Field, Input, Select, Textarea, parseNumber } from "@/components/ui/Field";
import { useStore } from "@/lib/store";
import { DEFAULT_PILLARS } from "@/lib/seed";
import { validateEventInfo } from "@/lib/events";
import { shortDate } from "@/lib/format";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (eventId: string) => void;
}

const STANDARD = "standar";

export function CreateEventSheet({ open, onClose, onCreated }: Props) {
  const events = useStore((s) => s.events);
  const items = useStore((s) => s.items);
  const createEvent = useStore((s) => s.createEvent);
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("");
  const [startDate, setStart] = useState("");
  const [endDate, setEnd] = useState("");
  const [location, setLocation] = useState("Summarecon Mall Serpong");
  const [description, setDescription] = useState("");
  const [revenue, setRevenue] = useState("");
  const [template, setTemplate] = useState(STANDARD);
  const [copyItems, setCopyItems] = useState(true);
  const [error, setError] = useState("");

  const source = events.find((e) => e.id === template);
  const preview = useMemo(() => {
    const pillars = source?.pillars.filter((p) => !p.archived) ?? DEFAULT_PILLARS;
    const count = source && copyItems ? items.filter((i) => i.eventId === source.id && !i.archived).length : 0;
    return { pillars: pillars.map((p) => p.name).join(", "), count };
  }, [source, copyItems, items]);

  const reset = () => {
    setName(""); setTheme(""); setStart(""); setEnd(""); setDescription(""); setRevenue("");
    setTemplate(STANDARD); setCopyItems(true); setError("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const info = {
      name: name.trim(), theme: theme.trim(), startDate, endDate, location: location.trim(),
      description: description.trim(), revenueBudget: parseNumber(revenue), revenueActual: 0,
    };
    const problem = validateEventInfo(info);
    if (problem) return setError(problem);
    const id = createEvent({ info, templateEventId: source?.id, copyItems: Boolean(source) && copyItems });
    reset();
    onCreated(id);
  };

  return (
    <Sheet open={open} onClose={onClose} wide title="Buat event baru" subtitle="Event baru langsung punya pilar, tahapan, dan bobot. Tanggal tiap tahap diisi setelah event dibuat.">
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nama event" className="sm:col-span-2"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. 20th SMS Anniversary" autoFocus /></Field>
          <Field label="Tema / program"><Input value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="mis. Anniversary 2027" /></Field>
          <Field label="Target pendapatan (Rp)"><Input inputMode="numeric" value={revenue} onChange={(e) => setRevenue(e.target.value)} placeholder="0" className="num" /></Field>
          <Field label="Tanggal mulai"><Input type="date" value={startDate} onChange={(e) => setStart(e.target.value)} /></Field>
          <Field label="Tanggal selesai"><Input type="date" value={endDate} min={startDate || undefined} onChange={(e) => setEnd(e.target.value)} /></Field>
          <Field label="Lokasi" className="sm:col-span-2"><Input value={location} onChange={(e) => setLocation(e.target.value)} /></Field>
          <Field label="Deskripsi" className="sm:col-span-2"><Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Konsep singkat event" /></Field>
        </div>

        <section className="grid gap-3 rounded-2xl border border-line bg-sunken/60 p-4">
          <Field label="Mulai dari">
            <Select value={template} onChange={(e) => setTemplate(e.target.value)}>
              <option value={STANDARD}>Template standar (5 pilar)</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>Salin struktur dari: {ev.info.name} ({shortDate(ev.info.startDate)})</option>
              ))}
            </Select>
          </Field>
          {source ? (
            <label className="flex cursor-pointer items-start gap-2.5 text-sm">
              <input type="checkbox" checked={copyItems} onChange={(e) => setCopyItems(e.target.checked)} className="mt-0.5 size-4 accent-[var(--color-brand)]" />
              <span>Salin juga daftar item, PIC, dan anggarannya<span className="block text-xs text-muted">Tanggal, realisasi, dokumen, dan status tidak ikut disalin.</span></span>
            </label>
          ) : null}
          <p className="text-xs text-ink-2">
            Akan dibuat: <b>{preview.pillars}</b>{preview.count ? <> · <b className="num">{preview.count} item</b></> : " · belum ada item"}.
          </p>
        </section>

        {error ? <p className="rounded-xl bg-bad-soft px-3 py-2 text-xs font-semibold text-bad" role="alert">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => { reset(); onClose(); }}>Batal</Button>
          <Button variant="primary" type="submit">Buat event</Button>
        </div>
      </form>
    </Sheet>
  );
}
