import { bad, requireAdmin } from "@/lib/admin-api"
import { deleteImageFiles, updateDb, type Focus } from "@/lib/photos"

const FOCI: Focus[] = ["center", "top", "bottom"]

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/photos/[id]">) {
  const denied = await requireAdmin()
  if (denied) return denied
  const { id } = await ctx.params
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return bad("Neplatná data.")

  const result = await updateDb((db) => {
    const photo = db.photos.find((p) => p.id === id)
    if (!photo) return "notfound" as const
    if (typeof body.title === "string") photo.title = body.title.trim().slice(0, 200)
    if (Array.isArray(body.categories)) {
      const known = new Set(db.categories.map((c) => c.id))
      const cats = body.categories.filter((c): c is string => typeof c === "string" && known.has(c))
      if (cats.length === 0) return "nocat" as const
      photo.categories = cats
    }
    if (typeof body.focus === "string" && FOCI.includes(body.focus as Focus)) photo.focus = body.focus as Focus
    if (typeof body.hidden === "boolean") photo.hidden = body.hidden
    return photo
  })
  if (result === "notfound") return bad("Fotka neexistuje.", 404)
  if (result === "nocat") return bad("Fotka musí mít aspoň jednu kategorii.")
  return Response.json(result)
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/photos/[id]">) {
  const denied = await requireAdmin()
  if (denied) return denied
  const { id } = await ctx.params
  const found = await updateDb((db) => {
    const before = db.photos.length
    db.photos = db.photos.filter((p) => p.id !== id)
    db.hero = db.hero.filter((h) => h !== id)
    return db.photos.length !== before
  })
  if (!found) return bad("Fotka neexistuje.", 404)
  await deleteImageFiles(id)
  return Response.json({ ok: true })
}
