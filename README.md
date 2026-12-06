# jinefotky.cz

Web Marko Zekić – Jiné fotky. Next.js 16 (App Router), Tailwind 4, shadcn/ui. Kontaktní formulář posílá e-mail přes Resend (`app/api/contact/route.ts`).

## Lokálně

```bash
npm install
cp .env.example .env.local   # doplnit RESEND_API_KEY
npm run dev
```

## Produkce (VPS nodio)

Stejně jako Manes: bare repo na serveru + post-receive hook, Caddy na hostu.

- `git push nodio main` → `/home/marko/repos/jinefotky.git` → hook (`deploy/server/post-receive`) → checkout do `/srv/jinefotky` → `docker compose build && up -d`
- `/srv/jinefotky/.env` (mimo git): `RESEND_API_KEY`, `APP_PORT` (port zapsat do `/srv/PORTS.md`)
- Caddy vhost: `deploy/server/Caddyfile.snippet`
