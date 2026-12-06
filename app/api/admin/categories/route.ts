import { bad, requireAdmin } from "@/lib/admin-api"
import { slugify, updateDb } from "@/lib/photos"

/** Přidat kategorii: { label } */
export async function POST(req: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const { label } = ((await req.json().catch(() => ({}))) ?? {}) as { label?: unknown }
  if (typeof label !== "string" || !label.trim()) return bad("Zadej název kategorie.")
  const clean = label.trim().slice(0, 40)
  const id = slugify(clean)
  if (!id || id === "all") return bad("Neplatný název kategorie.")
  const result = await updateDb((db) => {
    if (db.categories.some((c) => c.id === id)) return null
    const cat = { id, label: clean }
    db.categories.push(cat)
    return cat
  })
  if (!result) return bad("Taková kategorie už existuje.", 409)
  return Response.json(result, { status: 201 })
}

/** Přejmenovat kategorii: { id, label } */
export async function PATCH(req: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const { id, label } = ((await req.json().catch(() => ({}))) ?? {}) as { id?: unknown; label?: unknown }
  if (typeof id !== "string" || typeof label !== "string" || !label.trim()) return bad("Neplatná data.")
  const ok = await updateDb((db) => {
    const cat = db.categories.find((c) => c.id === id)
    if (cat) cat.label = label.trim().slice(0, 40)
    return Boolean(cat)
  })
  return ok ? Response.json({ ok: true }) : bad("Kategorie neexistuje.", 404)
}

/** Smazat kategorii: { id } – jen když v ní není žádná fotka. */
export async function DELETE(req: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const { id } = ((await req.json().catch(() => ({}))) ?? {}) as { id?: unknown }
  if (typeof id !== "string") return bad("Neplatná data.")
  const result = await updateDb((db) => {
    const used = db.photos.filter((p) => p.categories.includes(id)).length
    if (used) return used
    db.categories = db.categories.filter((c) => c.id !== id)
    return 0
  })
  if (result) return bad(`V kategorii je ${result} fotek, nejdřív je přeřaď.`, 409)
  return Response.json({ ok: true })
}
