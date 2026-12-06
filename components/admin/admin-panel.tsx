"use client"

import { useEffect, useState } from "react"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Eye, EyeOff, GripVertical, Star, Trash2, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { Category, Db, Focus, Photo } from "@/lib/photo-types"

const FOCUS_LABELS: Record<Focus, string> = { center: "Ořez: střed", top: "Ořez: nahoře", bottom: "Ořez: dole" }
const MAX_EDGE = 3000

type Pending = {
  key: string
  file: File
  preview: string
  title: string
  focus: Focus
  status: "ready" | "uploading" | "done" | "error"
  error?: string
}

async function api<T = unknown>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body instanceof FormData || body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) {
    window.location.reload()
  }
  if (!res.ok) throw new Error(data.error ?? `Chyba ${res.status}`)
  return data as T
}

/**
 * Zmenší fotku v prohlížeči před odesláním (rychlejší upload z mobilu).
 * Safari takhle zvládne i HEIC z iPhonu. Když prohlížeč formát neumí, pošle se originál.
 */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.type === "image/jpeg") {
      bitmap.close()
      return file
    }
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.92))
    return blob ?? file
  } catch {
    return file
  }
}

function CategoryChips({
  categories,
  value,
  onChange,
}: {
  categories: Category[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((c) => {
        const on = value.includes(c.id)
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onChange(on ? value.filter((v) => v !== c.id) : [...value, c.id])}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              on ? "bg-neutral-900 text-white border-neutral-900" : "border-border text-muted-foreground hover:border-foreground/40",
            )}
          >
            {c.label}
          </button>
        )
      })}
    </div>
  )
}

export function AdminPanel({ initial }: { initial: Db }) {
  const [categories, setCategories] = useState<Category[]>(initial.categories)
  const [photos, setPhotos] = useState<Photo[]>(initial.photos)
  const [pending, setPending] = useState<Pending[]>([])
  const [batchCats, setBatchCats] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState("")
  const [newCat, setNewCat] = useState("")
  const [filter, setFilter] = useState("all")
  const [hero, setHero] = useState<string[]>(initial.hero ?? [])
  const [dragging, setDragging] = useState<string | null>(null)

  useEffect(() => () => pending.forEach((p) => URL.revokeObjectURL(p.preview)), []) // eslint-disable-line react-hooks/exhaustive-deps

  function flash(text: string) {
    setMessage(text)
    setTimeout(() => setMessage((m) => (m === text ? "" : m)), 4000)
  }

  function pickFiles(list: FileList | null) {
    if (!list) return
    const added = Array.from(list).map<Pending>((file) => ({
      key: `${file.name}-${file.size}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
      title: "",
      focus: "center",
      status: "ready",
    }))
    setPending((p) => [...p.filter((x) => x.status !== "done"), ...added])
  }

  function updatePending(key: string, patch: Partial<Pending>) {
    setPending((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)))
  }

  async function uploadAll() {
    if (batchCats.length === 0) {
      flash("Vyber aspoň jednu kategorii.")
      return
    }
    setUploading(true)
    for (const item of pending.filter((p) => p.status === "ready" || p.status === "error")) {
      updatePending(item.key, { status: "uploading", error: undefined })
      try {
        const blob = await shrink(item.file)
        const form = new FormData()
        form.set("file", blob, item.file.name)
        form.set("title", item.title)
        form.set("focus", item.focus)
        form.set("categories", JSON.stringify(batchCats))
        const photo = await api<Photo>("/api/admin/photos", "POST", form)
        setPhotos((list) => [photo, ...list])
        updatePending(item.key, { status: "done" })
      } catch (err) {
        updatePending(item.key, { status: "error", error: (err as Error).message })
      }
    }
    setUploading(false)
  }

  async function patchPhoto(id: string, patch: Partial<Photo>) {
    const prev = photos
    setPhotos((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)))
    try {
      await api(`/api/admin/photos/${id}`, "PATCH", patch)
    } catch (err) {
      setPhotos(prev)
      flash((err as Error).message)
    }
  }

  async function deletePhoto(photo: Photo) {
    if (!window.confirm(`Opravdu smazat „${photo.title}“? Nejde to vrátit.`)) return
    try {
      await api(`/api/admin/photos/${photo.id}`, "DELETE")
      setPhotos((list) => list.filter((p) => p.id !== photo.id))
      setHero((list) => list.filter((h) => h !== photo.id))
    } catch (err) {
      flash((err as Error).message)
    }
  }

  async function move(id: string, dir: -1 | 1) {
    // posouvá se v rámci aktuálního filtru, ale ukládá se celé pořadí
    const visible = photos.filter((p) => filter === "all" || p.categories.includes(filter))
    const i = visible.findIndex((p) => p.id === id)
    const other = visible[i + dir]
    if (!other) return
    const next = [...photos]
    const a = next.findIndex((p) => p.id === id)
    const b = next.findIndex((p) => p.id === other.id)
    ;[next[a], next[b]] = [next[b], next[a]]
    setPhotos(next)
    try {
      await api("/api/admin/photos/order", "PUT", { ids: next.map((p) => p.id) })
    } catch (err) {
      flash((err as Error).message)
    }
  }

  async function saveHero(next: string[]) {
    const prev = hero
    setHero(next)
    try {
      await api("/api/admin/hero", "PUT", { ids: next })
    } catch (err) {
      setHero(prev)
      flash((err as Error).message)
    }
  }

  function toggleHero(id: string) {
    saveHero(hero.includes(id) ? hero.filter((h) => h !== id) : [...hero, id])
  }

  function moveHero(id: string, to: number) {
    const from = hero.indexOf(id)
    if (from === -1 || to < 0 || to >= hero.length || from === to) return
    const next = [...hero]
    next.splice(from, 1)
    next.splice(to, 0, id)
    saveHero(next)
  }

  async function addCategory(e: React.FormEvent) {
    e.preventDefault()
    try {
      const cat = await api<Category>("/api/admin/categories", "POST", { label: newCat })
      setCategories((c) => [...c, cat])
      setNewCat("")
    } catch (err) {
      flash((err as Error).message)
    }
  }

  async function renameCategory(cat: Category, label: string) {
    if (!label.trim() || label === cat.label) return
    try {
      await api("/api/admin/categories", "PATCH", { id: cat.id, label })
      setCategories((list) => list.map((c) => (c.id === cat.id ? { ...c, label: label.trim() } : c)))
    } catch (err) {
      flash((err as Error).message)
    }
  }

  async function deleteCategory(cat: Category) {
    if (!window.confirm(`Smazat kategorii „${cat.label}“?`)) return
    try {
      await api("/api/admin/categories", "DELETE", { id: cat.id })
      setCategories((list) => list.filter((c) => c.id !== cat.id))
    } catch (err) {
      flash((err as Error).message)
    }
  }

  async function logout() {
    await api("/api/admin/logout", "POST")
    window.location.reload()
  }

  const shown = photos.filter((p) => filter === "all" || p.categories.includes(filter))
  const waiting = pending.filter((p) => p.status !== "done").length

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:py-12 space-y-12">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-light">Správa fotek</h1>
        <div className="flex items-center gap-4 text-sm">
          <a href="/#portfolio" className="text-muted-foreground hover:text-foreground">
            Zobrazit web
          </a>
          <button onClick={logout} className="text-muted-foreground hover:text-foreground">
            Odhlásit
          </button>
        </div>
      </header>

      {message && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 rounded bg-foreground px-4 py-2 text-sm text-background shadow-lg">
          {message}
        </div>
      )}

      {/* Nahrávání */}
      <section className="space-y-5">
        <h2 className="text-lg font-medium">Nahrát nové fotky</h2>
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-8 text-center text-muted-foreground hover:border-foreground/40">
          <Upload className="h-8 w-8" />
          <span>Vybrat fotky z počítače nebo galerie</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              pickFiles(e.target.files)
              e.target.value = ""
            }}
          />
        </label>

        {pending.length > 0 && (
          <>
            <ul className="space-y-3">
              {pending.map((p) => (
                <li key={p.key} className="flex gap-3 rounded-lg border border-border p-3">
                  <img src={p.preview} alt="" className="h-20 w-20 shrink-0 rounded object-cover bg-muted" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <Input
                      placeholder="Název fotky (např. Sheltie na louce)"
                      value={p.title}
                      disabled={p.status === "uploading" || p.status === "done"}
                      onChange={(e) => updatePending(p.key, { title: e.target.value })}
                    />
                    <div className="flex items-center gap-3 text-sm">
                      <select
                        value={p.focus}
                        disabled={p.status === "uploading" || p.status === "done"}
                        onChange={(e) => updatePending(p.key, { focus: e.target.value as Focus })}
                        className="rounded border border-border bg-background px-2 py-1"
                      >
                        {Object.entries(FOCUS_LABELS).map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                      <span
                        className={cn(
                          "truncate",
                          p.status === "done" && "text-green-700",
                          p.status === "error" && "text-red-600",
                          p.status === "uploading" && "text-muted-foreground",
                        )}
                      >
                        {p.status === "uploading" && "Nahrávám…"}
                        {p.status === "done" && "Nahráno ✓"}
                        {p.status === "error" && p.error}
                      </span>
                    </div>
                  </div>
                  {p.status !== "uploading" && (
                    <button
                      onClick={() => {
                        URL.revokeObjectURL(p.preview)
                        setPending((list) => list.filter((x) => x.key !== p.key))
                      }}
                      className="self-start text-muted-foreground hover:text-foreground"
                      aria-label="Odebrat"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Kategorie pro vybrané fotky (můžeš zvolit víc):</p>
              <CategoryChips categories={categories} value={batchCats} onChange={setBatchCats} />
            </div>

            <Button onClick={uploadAll} disabled={uploading || waiting === 0} className="w-full md:w-auto">
              {uploading ? "Nahrávám…" : `Nahrát ${waiting} ${waiting === 1 ? "fotku" : waiting < 5 ? "fotky" : "fotek"}`}
            </Button>
          </>
        )}
      </section>

      {/* Úvodní fotky */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium">Úvodní fotky (hero)</h2>
        <p className="text-sm text-muted-foreground">
          Střídají se v tomto pořadí na začátku webu. Pořadí změníš přetažením nebo šipkami, fotku přidáš hvězdičkou u
          fotky níže. Fotka v hero může být skrytá z portfolia.
        </p>
        {hero.length === 0 ? (
          <p className="text-sm text-muted-foreground">Zatím žádná fotka, web ukáže výchozí.</p>
        ) : (
          <ol className="flex gap-3 overflow-x-auto pb-2">
            {hero.map((id, i) => {
              const p = photos.find((x) => x.id === id)
              if (!p) return null
              return (
                <li
                  key={id}
                  draggable
                  onDragStart={() => setDragging(id)}
                  onDragEnd={() => setDragging(null)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (dragging) moveHero(dragging, i)
                    setDragging(null)
                  }}
                  className={cn(
                    "w-40 shrink-0 rounded-lg border border-border overflow-hidden bg-background",
                    dragging === id && "opacity-40",
                  )}
                >
                  <div className="relative aspect-[3/2] bg-muted cursor-grab active:cursor-grabbing">
                    <img
                      src={`/media/${p.id}-thumb.webp`}
                      alt={p.title}
                      draggable={false}
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{ objectPosition: p.focus }}
                    />
                    <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-xs text-white">{i + 1}</span>
                    <GripVertical className="absolute right-1 top-1 h-4 w-4 text-white drop-shadow" />
                  </div>
                  <div className="flex items-center justify-between px-1 py-1 text-muted-foreground">
                    <button
                      onClick={() => moveHero(id, i - 1)}
                      disabled={i === 0}
                      className="p-1.5 hover:text-foreground disabled:opacity-30"
                      aria-label="Dřív"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => toggleHero(id)}
                      className="p-1.5 hover:text-foreground"
                      aria-label="Odebrat z hero"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => moveHero(id, i + 1)}
                      disabled={i === hero.length - 1}
                      className="p-1.5 hover:text-foreground disabled:opacity-30"
                      aria-label="Později"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </section>

      {/* Kategorie */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium">Kategorie</h2>
        <ul className="flex flex-wrap gap-3">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center gap-1 rounded-full border border-border pl-3 pr-1">
              <input
                defaultValue={c.label}
                onBlur={(e) => renameCategory(c, e.target.value)}
                className="w-28 bg-transparent py-1 text-sm outline-none"
                aria-label="Název kategorie"
              />
              <span className="text-xs text-muted-foreground">
                {photos.filter((p) => p.categories.includes(c.id)).length}
              </span>
              <button
                onClick={() => deleteCategory(c)}
                className="p-1 text-muted-foreground hover:text-foreground"
                aria-label={`Smazat kategorii ${c.label}`}
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={addCategory} className="flex max-w-sm gap-2">
          <Input placeholder="Nová kategorie" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
          <Button type="submit" variant="outline" disabled={!newCat.trim()}>
            Přidat
          </Button>
        </form>
      </section>

      {/* Seznam fotek */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium">Fotky na webu ({photos.length})</h2>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded border border-border bg-background px-2 py-1 text-sm"
          >
            <option value="all">Všechny kategorie</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <p className="text-sm text-muted-foreground">
          Pořadí tady je pořadí na webu. Změny se ukládají hned.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p, i) => (
            <li key={p.id} className={cn("rounded-lg border border-border overflow-hidden", p.hidden && "opacity-50")}>
              <div className="relative aspect-[3/2] bg-muted">
                <img
                  src={`/media/${p.id}-thumb.webp`}
                  alt={p.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: p.focus }}
                />
              </div>
              <div className="space-y-3 p-3">
                <input
                  defaultValue={p.title}
                  onBlur={(e) => e.target.value.trim() !== p.title && patchPhoto(p.id, { title: e.target.value })}
                  className="w-full bg-transparent text-sm font-medium outline-none border-b border-transparent focus:border-border"
                  aria-label="Název fotky"
                />
                <CategoryChips
                  categories={categories}
                  value={p.categories}
                  onChange={(next) =>
                    next.length ? patchPhoto(p.id, { categories: next }) : flash("Fotka musí mít aspoň jednu kategorii.")
                  }
                />
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={p.focus}
                    onChange={(e) => patchPhoto(p.id, { focus: e.target.value as Focus })}
                    className="rounded border border-border bg-background px-2 py-1 text-sm"
                  >
                    {Object.entries(FOCUS_LABELS).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <button
                      onClick={() => move(p.id, -1)}
                      disabled={i === 0}
                      className="p-1.5 hover:text-foreground disabled:opacity-30"
                      aria-label="Posunout dopředu"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => move(p.id, 1)}
                      disabled={i === shown.length - 1}
                      className="p-1.5 hover:text-foreground disabled:opacity-30"
                      aria-label="Posunout dozadu"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => toggleHero(p.id)}
                      className={cn("p-1.5 hover:text-foreground", hero.includes(p.id) && "text-amber-500")}
                      aria-label={hero.includes(p.id) ? "Odebrat z úvodních fotek" : "Přidat do úvodních fotek"}
                      title={hero.includes(p.id) ? "V úvodních fotkách" : "Přidat do úvodních fotek"}
                    >
                      <Star className="h-4 w-4" fill={hero.includes(p.id) ? "currentColor" : "none"} />
                    </button>
                    <button
                      onClick={() => patchPhoto(p.id, { hidden: !p.hidden })}
                      className="p-1.5 hover:text-foreground"
                      aria-label={p.hidden ? "Zobrazit na webu" : "Skrýt z webu"}
                      title={p.hidden ? "Skrytá – kliknutím zobrazit" : "Skrýt z webu"}
                    >
                      {p.hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => deletePhoto(p)}
                      className="p-1.5 hover:text-red-600"
                      aria-label="Smazat"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
