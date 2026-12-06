import { bad, requireAdmin } from "@/lib/admin-api"
import { updateDb } from "@/lib/photos"

/** Nové pořadí fotek: { ids: string[] } */
export async function PUT(req: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const { ids } = ((await req.json().catch(() => ({}))) ?? {}) as { ids?: unknown }
  if (!Array.isArray(ids)) return bad("Neplatná data.")
  await updateDb((db) => {
    const pos = new Map(ids.map((id, i) => [id, i]))
    // fotky, které klient neposlal (např. právě nahrané jinde), zůstanou na konci
    db.photos.sort((a, b) => (pos.get(a.id) ?? Infinity) - (pos.get(b.id) ?? Infinity))
  })
  return Response.json({ ok: true })
}
