import { bad, requireAdmin } from "@/lib/admin-api"
import { deleteImageFiles, newId, processImage, readDb, updateDb, type Focus, type Photo } from "@/lib/photos"

const MAX_BYTES = 40 * 1024 * 1024
const FOCI: Focus[] = ["center", "top", "bottom"]

export async function GET() {
  const denied = await requireAdmin()
  if (denied) return denied
  return Response.json(await readDb())
}

export async function POST(req: Request) {
  const denied = await requireAdmin()
  if (denied) return denied

  const form = await req.formData().catch(() => null)
  const file = form?.get("file")
  if (!form || !(file instanceof File)) return bad("Chybí soubor.")
  if (file.size > MAX_BYTES) return bad("Soubor je větší než 40 MB.", 413)

  const title = String(form.get("title") ?? "").trim().slice(0, 200)
  const focusRaw = String(form.get("focus") ?? "center") as Focus
  const focus = FOCI.includes(focusRaw) ? focusRaw : "center"
  let categories: string[] = []
  try {
    categories = JSON.parse(String(form.get("categories") ?? "[]"))
  } catch {}
  const known = new Set((await readDb()).categories.map((c) => c.id))
  categories = Array.isArray(categories) ? categories.filter((c) => known.has(c)) : []
  if (categories.length === 0) return bad("Vyber aspoň jednu kategorii.")

  const id = newId()
  let size: { width: number; height: number }
  try {
    size = await processImage(Buffer.from(await file.arrayBuffer()), id)
  } catch (err) {
    console.error("[photos] převod selhal", err)
    await deleteImageFiles(id)
    return bad("Fotku se nepodařilo převést. Je to JPG, PNG, WebP nebo AVIF?", 422)
  }

  const photo: Photo = {
    id,
    title: title || file.name.replace(/\.[^.]+$/, ""),
    categories,
    ...size,
    focus,
    hidden: false,
    createdAt: new Date().toISOString(),
  }
  await updateDb((db) => {
    db.photos.unshift(photo)
  })
  return Response.json(photo, { status: 201 })
}
