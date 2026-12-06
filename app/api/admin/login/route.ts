import { adminConfigured, checkPassword, clearFailedLogins, clientIp, createSession, loginBlocked, recordFailedLogin } from "@/lib/auth"
import { bad } from "@/lib/admin-api"

export async function POST(req: Request) {
  if (!adminConfigured()) return bad("Admin není nastavený (ADMIN_PASSWORD, SESSION_SECRET v .env).", 503)
  const ip = clientIp(req)
  if (loginBlocked(ip)) return bad("Příliš mnoho pokusů. Zkus to za 15 minut.", 429)
  const { password } = (await req.json().catch(() => ({}))) as { password?: string }
  if (typeof password !== "string" || !checkPassword(password)) {
    recordFailedLogin(ip)
    return bad("Špatné heslo.", 401)
  }
  clearFailedLogins(ip)
  await createSession()
  return Response.json({ ok: true })
}
