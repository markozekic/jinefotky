import "server-only"
import { isAdmin } from "./auth"

export async function requireAdmin() {
  if (!(await isAdmin())) {
    return Response.json({ error: "Nepřihlášen." }, { status: 401 })
  }
  return null
}

export function bad(error: string, status = 400) {
  return Response.json({ error }, { status })
}
