import type { Metadata } from "next"
import { adminConfigured, isAdmin } from "@/lib/auth"
import { readDb } from "@/lib/photos"
import { LoginForm } from "@/components/admin/login-form"
import { AdminPanel } from "@/components/admin/admin-panel"

export const dynamic = "force-dynamic"
export const metadata: Metadata = {
  title: "Správa fotek | Jiné fotky",
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  if (!adminConfigured()) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 text-center">
        <p className="max-w-md text-muted-foreground">
          Admin není nastavený. Na serveru doplň do <code>.env</code> proměnné <code>ADMIN_PASSWORD</code> a{" "}
          <code>SESSION_SECRET</code> (aspoň 32 znaků) a restartuj kontejner.
        </p>
      </main>
    )
  }
  if (!(await isAdmin())) return <LoginForm />
  return <AdminPanel initial={await readDb()} />
}
