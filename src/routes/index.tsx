import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, useCallback, useRef, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, X, Pencil, Check, Plus, Trash2, Upload, GripVertical } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumen — Responsive Image Gallery" },
      { name: "description", content: "A responsive image gallery with editable captions, category filters, lightbox preview, and configurable 3D tilt." },
      { property: "og:title", content: "Lumen — Responsive Image Gallery" },
      { property: "og:description", content: "Browse curated photography with editable captions, category filters and a fullscreen lightbox." },
    ],
  }),
  component: Gallery,
});

type Category = "all" | "nature" | "architecture" | "people" | "travel" | "food";

type Photo = {
  id: number;
  src: string;
  title: string;
  category: Exclude<Category, "all">;
  defaultCaption: string;
  uploaded?: boolean;
};

const photos: Photo[] = [
  { id: 1, title: "Alpine Reverie", category: "nature", defaultCaption: "First light spilling across the ridge.", src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80" },
  { id: 2, title: "Glass Geometry", category: "architecture", defaultCaption: "A grid of reflections in the financial district.", src: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=1600&q=80" },
  { id: 3, title: "Quiet Portrait", category: "people", defaultCaption: "Studio window, late afternoon.", src: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=1600&q=80" },
  { id: 4, title: "Lantern Streets", category: "travel", defaultCaption: "Old town alleys glowing after the rain.", src: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1600&q=80" },
  { id: 5, title: "Citrus Still Life", category: "food", defaultCaption: "Backyard lemons on a linen cloth.", src: "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=1600&q=80" },
  { id: 6, title: "Forest Light", category: "nature", defaultCaption: "Shafts of sun through old pines.", src: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=80" },
  { id: 7, title: "Concrete Curves", category: "architecture", defaultCaption: "A staircase that refuses to be a line.", src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1600&q=80" },
  { id: 8, title: "Market Morning", category: "people", defaultCaption: "A vendor arranging the day's flowers.", src: "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=1600&q=80" },
  { id: 9, title: "Coastal Drive", category: "travel", defaultCaption: "Highway One, somewhere past Big Sur.", src: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1600&q=80" },
  { id: 10, title: "Espresso Hour", category: "food", defaultCaption: "The slow ritual before the day begins.", src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=80" },
  { id: 11, title: "Misty Peaks", category: "nature", defaultCaption: "Clouds caught between the summits.", src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80" },
  { id: 12, title: "Atrium", category: "architecture", defaultCaption: "Light pouring down through five floors of glass.", src: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&q=80" },
  { id: 13, title: "Desert Dunes", category: "nature", defaultCaption: "Wind redrawing the map every hour.", src: "https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?w=1600&q=80" },
  { id: 14, title: "Aurora Field", category: "nature", defaultCaption: "Green ribbons over a sleeping valley.", src: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?w=1600&q=80" },
  { id: 15, title: "Spiral Staircase", category: "architecture", defaultCaption: "Looking up into a perfect helix.", src: "https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=1600&q=80" },
  { id: 16, title: "Brutalist Form", category: "architecture", defaultCaption: "Heavy concrete, surprisingly graceful.", src: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&q=80" },
  { id: 17, title: "Studio Window", category: "people", defaultCaption: "Reading in borrowed daylight.", src: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=1600&q=80" },
  { id: 18, title: "Golden Hour", category: "people", defaultCaption: "The last warm minute of the day.", src: "https://images.unsplash.com/photo-1500917293891-ef795e70e1f6?w=1600&q=80" },
  { id: 19, title: "Tokyo Neon", category: "travel", defaultCaption: "Shinjuku reflected in wet asphalt.", src: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=1600&q=80" },
  { id: 20, title: "Santorini Blue", category: "travel", defaultCaption: "White walls, that exact shade of sea.", src: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1600&q=80" },
  { id: 21, title: "Berry Bowl", category: "food", defaultCaption: "Picked an hour before the photograph.", src: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=1600&q=80" },
  { id: 22, title: "Pasta Fresca", category: "food", defaultCaption: "Flour, eggs, and a steady afternoon.", src: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=1600&q=80" },
  { id: 23, title: "River Bend", category: "nature", defaultCaption: "Following the water until it disappears.", src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1600&q=80" },
  { id: 24, title: "Old Town", category: "travel", defaultCaption: "Cobblestones older than the country.", src: "https://images.unsplash.com/photo-1473951574080-01fe45ec8643?w=1600&q=80" },
];

const categories: { id: Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "nature", label: "Nature" },
  { id: "architecture", label: "Architecture" },
  { id: "people", label: "People" },
  { id: "travel", label: "Travel" },
  { id: "food", label: "Food" },
];

const CAPTIONS_KEY = "lumen.captions.v1";
const TILT_KEY = "lumen.tilt.v1";
const UPLOADS_KEY = "lumen.uploads.v1";
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024; // 6MB per image (localStorage friendly)

const uploadableCategories = categories.filter((c) => c.id !== "all") as { id: Exclude<Category, "all">; label: string }[];

function readFileAsDataURL(file: File) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

type TiltCardProps = {
  strength: number;
  reducedMotion: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
  className?: string;
  children: React.ReactNode;
};

function TiltCard({ strength, reducedMotion, onClick, style, className, children }: TiltCardProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const raf = useRef<number | null>(null);

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || strength === 0) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(-y * strength).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * strength).toFixed(2)}deg`);
      el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(0)}px`);
      el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(0)}px`);
    });
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <button
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={style}
      className={className}
      data-tilt={reducedMotion || strength === 0 ? "off" : "on"}
    >
      {children}
    </button>
  );
}

function Gallery() {
  const [active, setActive] = useState<Category>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [captions, setCaptions] = useState<Record<number, string>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [tilt, setTilt] = useState(12);
  const [uploads, setUploads] = useState<Photo[]>([]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  // Load persisted state
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CAPTIONS_KEY);
      if (raw) setCaptions(JSON.parse(raw));
      const t = localStorage.getItem(TILT_KEY);
      if (t !== null) setTilt(Number(t));
      const u = localStorage.getItem(UPLOADS_KEY);
      if (u) setUploads(JSON.parse(u));
    } catch {}
  }, []);

  const persistCaptions = (next: Record<number, string>) => {
    setCaptions(next);
    try { localStorage.setItem(CAPTIONS_KEY, JSON.stringify(next)); } catch {}
  };

  const persistUploads = (next: Photo[]) => {
    setUploads(next);
    try { localStorage.setItem(UPLOADS_KEY, JSON.stringify(next)); } catch {}
  };

  const setTiltStrength = (v: number) => {
    setTilt(v);
    try { localStorage.setItem(TILT_KEY, String(v)); } catch {}
  };

  const getCaption = (p: Photo) => captions[p.id] ?? p.defaultCaption;

  const allPhotos = useMemo<Photo[]>(() => [...uploads, ...photos], [uploads]);

  const filtered = useMemo(
    () => (active === "all" ? allPhotos : allPhotos.filter((p) => p.category === active)),
    [active, allPhotos],
  );


  const close = useCallback(() => setLightboxIdx(null), []);
  const next = useCallback(
    () => setLightboxIdx((i) => (i === null ? i : (i + 1) % filtered.length)),
    [filtered.length],
  );
  const prev = useCallback(
    () => setLightboxIdx((i) => (i === null ? i : (i - 1 + filtered.length) % filtered.length)),
    [filtered.length],
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (editingId !== null) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxIdx, close, next, prev, editingId]);

  const current = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  const startEdit = (p: Photo) => {
    setEditingId(p.id);
    setDraft(getCaption(p));
  };
  const saveEdit = (p: Photo) => {
    const value = draft.trim();
    if (p.uploaded) {
      // For uploads, edit the photo's caption in place.
      const nextUploads = uploads.map((u) => u.id === p.id ? { ...u, defaultCaption: value || u.defaultCaption } : u);
      persistUploads(nextUploads);
    } else {
      const next = { ...captions };
      if (!value || value === p.defaultCaption) delete next[p.id];
      else next[p.id] = value;
      persistCaptions(next);
    }
    setEditingId(null);
  };

  const deleteUpload = (id: number) => {
    const nextUploads = uploads.filter((u) => u.id !== id);
    persistUploads(nextUploads);
    const nextCaptions = { ...captions };
    delete nextCaptions[id];
    persistCaptions(nextCaptions);
    if (lightboxIdx !== null) setLightboxIdx(null);
  };

  const reorderUploads = (fromId: number, toId: number) => {
    if (fromId === toId) return;
    const from = uploads.findIndex((u) => u.id === fromId);
    const to = uploads.findIndex((u) => u.id === toId);
    if (from < 0 || to < 0) return;
    const next = [...uploads];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    persistUploads(next);
  };

  const addUploads = async (files: FileList, category: Exclude<Category, "all">, titlePrefix: string, caption: string) => {
    const accepted = Array.from(files).filter((f) => f.type.startsWith("image/") && f.size <= MAX_UPLOAD_BYTES);
    if (accepted.length === 0) return { ok: false, message: "No valid images (max 6MB each)." };
    const baseId = Date.now();
    const created: Photo[] = [];
    for (let i = 0; i < accepted.length; i++) {
      const f = accepted[i];
      try {
        const src = await readFileAsDataURL(f);
        const cleanName = f.name.replace(/\.[^.]+$/, "");
        const title = (titlePrefix.trim() || cleanName || "Untitled") + (accepted.length > 1 ? ` ${i + 1}` : "");
        created.push({
          id: baseId + i,
          src,
          title,
          category,
          defaultCaption: caption.trim() || "Added to the gallery.",
          uploaded: true,
        });
      } catch {}
    }
    if (created.length === 0) return { ok: false, message: "Could not read those files." };
    try {
      persistUploads([...created, ...uploads]);
    } catch {
      return { ok: false, message: "Storage full — try fewer/smaller images." };
    }
    setActive(category);
    return { ok: true, message: `Added ${created.length} photo${created.length > 1 ? "s" : ""}.` };
  };


  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8 sm:pt-24">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
          Vol. 01 — Curated Frames
        </p>
        <h1 className="mt-4 font-display text-5xl leading-[0.95] tracking-tight sm:text-7xl">
          A gallery of <em className="font-display italic text-accent">quiet</em> moments.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Browse a hand-picked collection across nature, architecture and life. Tap the pencil on any frame to write your own caption — it stays on this device.
        </p>
      </section>

      <section className="sticky top-0 z-30 border-y border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex gap-2 overflow-x-auto">
            {categories.map((c) => {
              const isActive = c.id === active;
              return (
                <button
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-transparent text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <button
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition hover:opacity-90"
            >
              <Plus className="h-4 w-4" /> Add photo
            </button>
            <label className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="font-mono uppercase tracking-[0.2em]">Tilt</span>
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={tilt}
                disabled={reducedMotion}
                onChange={(e) => setTiltStrength(Number(e.target.value))}
                className="h-1 w-28 cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="3D tilt strength"
              />
              <span className="w-6 font-mono tabular-nums">{reducedMotion ? "—" : tilt}</span>
            </label>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14" style={{ perspective: "1400px" }}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {filtered.map((p, idx) => {
            const caption = getCaption(p);
            const isCustom = captions[p.id] !== undefined;
            return (
              <div
                key={p.id}
                draggable={p.uploaded}
                onDragStart={(e) => {
                  if (!p.uploaded) return;
                  setDragId(p.id);
                  e.dataTransfer.effectAllowed = "move";
                  try { e.dataTransfer.setData("text/plain", String(p.id)); } catch {}
                }}
                onDragEnd={() => { setDragId(null); setDragOverId(null); }}
                onDragOver={(e) => {
                  if (!p.uploaded || dragId === null || dragId === p.id) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverId !== p.id) setDragOverId(p.id);
                }}
                onDragLeave={() => { if (dragOverId === p.id) setDragOverId(null); }}
                onDrop={(e) => {
                  if (!p.uploaded || dragId === null) return;
                  e.preventDefault();
                  reorderUploads(dragId, p.id);
                  setDragId(null);
                  setDragOverId(null);
                }}
                className={`group/cell relative transition ${dragId === p.id ? "opacity-40" : ""} ${dragOverId === p.id ? "ring-2 ring-accent ring-offset-2 ring-offset-background rounded-xl" : ""} ${p.uploaded ? "cursor-grab active:cursor-grabbing" : ""}`}
              >
                <TiltCard
                  strength={tilt}
                  reducedMotion={reducedMotion}
                  onClick={() => setLightboxIdx(idx)}
                  style={{
                    aspectRatio: idx % 5 === 0 ? "3 / 4" : idx % 4 === 0 ? "4 / 5" : "1 / 1",
                    animationDelay: reducedMotion ? "0ms" : `${Math.min(idx, 12) * 60}ms`,
                  }}
                  className={`tilt-card group relative block w-full overflow-hidden rounded-xl bg-muted text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${reducedMotion ? "" : "animate-float-in"}`}
                >
                  <img
                    src={p.src}
                    alt={p.title}
                    loading="lazy"
                    className="tilt-img h-full w-full object-cover"
                  />
                  <div className="tilt-glare pointer-events-none absolute inset-0" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/0" />
                  <div className="caption pointer-events-none absolute inset-x-0 bottom-0 p-3 text-left sm:p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
                      {p.category}
                    </p>
                    <p className="mt-1 font-display text-base leading-tight text-white sm:text-lg">{p.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-snug text-white/75">
                      {caption}
                      {isCustom && <span className="ml-1 text-accent">·</span>}
                    </p>
                  </div>
                </TiltCard>
                <div className="absolute right-2 top-2 z-10 flex gap-1.5 opacity-0 transition group-hover/cell:opacity-100 focus-within:opacity-100">
                  <button
                    onClick={(e) => { e.stopPropagation(); startEdit(p); }}
                    aria-label={`Edit caption for ${p.title}`}
                    className="rounded-full bg-black/60 p-1.5 text-white backdrop-blur transition hover:bg-accent hover:text-accent-foreground"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  {p.uploaded && (
                    <button
                      onClick={(e) => { e.stopPropagation(); if (confirm(`Remove "${p.title}"?`)) deleteUpload(p.id); }}
                      aria-label={`Delete ${p.title}`}
                      className="rounded-full bg-black/60 p-1.5 text-white backdrop-blur transition hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                {p.uploaded && (
                  <span className="pointer-events-none absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-accent backdrop-blur">
                    <GripVertical className="h-3 w-3" /> Drag
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-muted-foreground">No photos in this category yet.</p>
            <button onClick={() => setUploadOpen(true)} className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-accent bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition hover:opacity-90">
              <Plus className="h-4 w-4" /> Add a photo
            </button>
          </div>
        )}
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-5 py-8 text-xs text-muted-foreground sm:px-8">
          © {new Date().getFullYear()} Lumen Gallery — Photographs courtesy of Unsplash.
        </div>
      </footer>

      {/* Inline caption editor (modal) */}
      {editingId !== null && (() => {
        const p = allPhotos.find((x) => x.id === editingId);
        if (!p) return null;
        return (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 animate-fade-in" onClick={() => setEditingId(null)}>
            <div className="w-full max-w-md rounded-xl border border-border bg-background p-5 shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Edit caption</p>
              <p className="mt-1 font-display text-xl">{p.title}</p>
              <textarea
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) saveEdit(p);
                  if (e.key === "Escape") setEditingId(null);
                }}
                rows={3}
                maxLength={180}
                className="mt-4 w-full resize-none rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground outline-none focus:border-accent"
                placeholder="Write a caption…"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-mono">{draft.length}/180</span>
                <span className="font-mono">⌘ + Enter to save</span>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                {!p.uploaded && (
                  <button
                    onClick={() => {
                      const next = { ...captions }; delete next[p.id]; persistCaptions(next);
                      setDraft(p.defaultCaption);
                    }}
                    className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
                  >
                    Reset
                  </button>
                )}
                <button
                  onClick={() => setEditingId(null)}
                  className="rounded-md border border-border px-3 py-1.5 text-xs transition hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={() => saveEdit(p)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground transition hover:opacity-90"
                >
                  <Check className="h-3.5 w-3.5" /> Save
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 animate-fade-in sm:p-8"
          onClick={close}
          role="dialog"
          aria-modal="true"
        >
          <button onClick={close} aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white backdrop-blur transition hover:bg-white/20 sm:right-6 sm:top-6">
            <X className="h-5 w-5" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); prev(); }} aria-label="Previous" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur transition hover:bg-white/20 sm:left-6 sm:p-3">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); next(); }} aria-label="Next" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white backdrop-blur transition hover:bg-white/20 sm:right-6 sm:p-3">
            <ChevronRight className="h-6 w-6" />
          </button>

          <figure className="flex max-h-full w-full max-w-5xl flex-col items-center gap-4 animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <img src={current.src} alt={current.title} className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain shadow-2xl" />
            <figcaption className="flex w-full flex-col gap-3 text-white sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
                  {current.category}
                </p>
                <p className="font-display text-xl">{current.title}</p>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-white/80">
                  {getCaption(current)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <button
                    onClick={() => startEdit(current)}
                    className="inline-flex items-center gap-1.5 text-accent hover:underline"
                  >
                    <Pencil className="h-3 w-3" /> Edit caption
                  </button>
                  {current.uploaded && (
                    <button
                      onClick={() => { if (confirm(`Remove "${current.title}"?`)) deleteUpload(current.id); }}
                      className="inline-flex items-center gap-1.5 text-white/70 hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="shrink-0 font-mono text-xs text-white/60">
                {(lightboxIdx ?? 0) + 1} / {filtered.length}
              </p>
            </figcaption>
          </figure>
        </div>
      )}

      {uploadOpen && (
        <UploadModal
          onClose={() => setUploadOpen(false)}
          onSubmit={addUploads}
        />
      )}
    </main>
  );
}

type UploadModalProps = {
  onClose: () => void;
  onSubmit: (files: FileList, category: Exclude<Category, "all">, title: string, caption: string) => Promise<{ ok: boolean; message: string }>;
};

function UploadModal({ onClose, onSubmit }: UploadModalProps) {
  const [files, setFiles] = useState<FileList | null>(null);
  const [category, setCategory] = useState<Exclude<Category, "all">>("nature");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const fileList = files ? Array.from(files) : [];

  const handleSubmit = async () => {
    if (!files || files.length === 0) { setErr("Choose at least one image."); return; }
    setBusy(true); setErr(null);
    const res = await onSubmit(files, category, title, caption);
    setBusy(false);
    if (!res.ok) setErr(res.message);
    else onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-lg rounded-xl border border-border bg-background p-5 shadow-2xl animate-scale-in sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">New entry</p>
            <p className="mt-1 font-display text-2xl">Add a photo</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault(); setDragOver(false);
            if (e.dataTransfer.files?.length) setFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`mt-5 cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition ${dragOver ? "border-accent bg-accent/5" : "border-border hover:border-accent/60"}`}
        >
          <Upload className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-2 text-sm">
            <span className="font-medium text-foreground">Click to upload</span>
            <span className="text-muted-foreground"> or drag and drop</span>
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">PNG · JPG · WebP · max 6MB</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => setFiles(e.target.files)}
          />
        </div>

        {fileList.length > 0 && (
          <ul className="mt-3 max-h-24 space-y-1 overflow-auto rounded-md border border-border bg-muted/30 p-2 text-xs">
            {fileList.map((f, i) => (
              <li key={i} className="flex items-center justify-between gap-3 truncate">
                <span className="truncate">{f.name}</span>
                <span className="shrink-0 font-mono text-muted-foreground">{(f.size / 1024 / 1024).toFixed(2)} MB</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={60}
              placeholder="e.g. Harbor Lights"
              className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Exclude<Category, "all">)}
              className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm outline-none focus:border-accent"
            >
              {uploadableCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="mt-3 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Caption</span>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={180}
            rows={2}
            placeholder="A short note about this photo…"
            className="resize-none rounded-md border border-border bg-muted/40 px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </label>

        {err && <p className="mt-3 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{err}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-md border border-border px-3 py-1.5 text-xs transition hover:bg-muted">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={busy || !files || files.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-1.5 text-xs font-medium text-accent-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" /> {busy ? "Adding…" : `Add ${fileList.length || ""}`.trim()}
          </button>
        </div>
      </div>
    </div>
  );
}
