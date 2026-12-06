import { promises as fs } from "node:fs"
import { photoFile } from "@/lib/photos"

export async function GET(_req: Request, ctx: RouteContext<"/media/[file]">) {
  const { file } = await ctx.params
  const p = photoFile(file)
  if (!p) return new Response("Not found", { status: 404 })
  try {
    const data = await fs.readFile(p)
    return new Response(data, {
      headers: {
        "Content-Type": "image/webp",
        // názvy souborů jsou unikátní (id), takže se dají cachovat napořád
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    })
  } catch {
    return new Response("Not found", { status: 404 })
  }
}
