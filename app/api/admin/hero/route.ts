import { bad, requireAdmin } from "@/lib/admin-api"
import { updateDb } from "@/lib/photos"

/** Fotky v úvodní sekci v daném pořadí: { ids: string[] } */
export async function PUT(req: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const { ids } = ((await req.json().catch(() => ({}))) ?? {}) as { ids?: unknown }
  if (!Array.isArray(ids)) return bad("Neplatná data.")
  const hero = await updateDb((db) => {
    const known = new Set(db.photos.map((p) => p.id))
    db.hero = [...new Set(ids.filter((id): id is string => typeof id === "string" && known.has(id)))]
    return db.hero
  })
  return Response.json({ hero })
}
