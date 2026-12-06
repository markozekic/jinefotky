import "server-only"
import { createHmac, timingSafeEqual, createHash } from "node:crypto"
import { cookies } from "next/headers"

const COOKIE = "jf_admin"
const MAX_AGE_S = 30 * 24 * 3600

function secret() {
  const s = process.env.SESSION_SECRET
  if (!s || s.length < 32) throw new Error("SESSION_SECRET chybí nebo je kratší než 32 znaků")
  return s
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && (process.env.SESSION_SECRET?.length ?? 0) >= 32)
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url")
}

function safeEqual(a: string, b: string) {
  // porovnáváme hashe, aby délka nic neprozradila
  const ha = createHash("sha256").update(a).digest()
  const hb = createHash("sha256").update(b).digest()
  return timingSafeEqual(ha, hb)
}

export function checkPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected) return false
  return safeEqual(password, expected)
}

export async function createSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_S
  const value = `${exp}.${sign(String(exp))}`
  const store = await cookies()
  store.set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE_S,
  })
}

export async function destroySession() {
  const store = await cookies()
  store.delete(COOKIE)
}

export async function isAdmin() {
  if (!adminConfigured()) return false
  const value = (await cookies()).get(COOKIE)?.value
  if (!value) return false
  const [exp, sig] = value.split(".")
  if (!exp || !sig || Number(exp) * 1000 < Date.now()) return false
  return safeEqual(sig, sign(exp))
}

// Jednoduchý limit pokusů o heslo: 5 neúspěchů za 15 minut na IP.
const attempts = new Map<string, { count: number; until: number }>()
const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILS = 5

export function loginBlocked(ip: string) {
  const a = attempts.get(ip)
  if (!a) return false
  if (a.until < Date.now()) {
    attempts.delete(ip)
    return false
  }
  return a.count >= MAX_FAILS
}

export function recordFailedLogin(ip: string) {
  const now = Date.now()
  const a = attempts.get(ip)
  if (!a || a.until < now) attempts.set(ip, { count: 1, until: now + WINDOW_MS })
  else a.count++
}

export function clearFailedLogins(ip: string) {
  attempts.delete(ip)
}

export function clientIp(req: Request) {
  // Caddy posílá X-Forwarded-For; kontejner je dostupný jen z localhostu
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"
}
