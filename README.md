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
- `/srv/jinefotky/.env` (mimo git): `RESEND_API_KEY`, `APP_PORT` (port zapsat do `/srv/PORTS.md`), `ADMIN_PASSWORD`, `SESSION_SECRET`
- `/srv/jinefotky/data` (mimo git i image, vlastník `10010:10010`): nahrané fotky a `photos.json`. Patří do záloh.
- Caddy vhost: `deploy/server/Caddyfile.snippet`

## Fotky v portfoliu

Portfolio se nečte z kódu, ale z `DATA_DIR` (lokálně `./data`, v kontejneru `/app/data` = na serveru `/srv/jinefotky/data`).

- Správa na `/admin` (heslo `ADMIN_PASSWORD`, přihlášení platí 30 dní). Nahrání více fotek naráz, kategorie (i víc na fotku), název, ořez, pořadí, skrytí, smazání.
- Server převede každou fotku přes sharp do WebP: `<id>-thumb.webp` (900 px, mřížka) a `<id>-full.webp` (2200 px, lightbox). Otočí podle EXIF a metadata vč. GPS zahodí. Prohlížeč fotku před odesláním zmenší na max 3000 px.
- Soubory servíruje `/media/<soubor>` s dlouhou cache.
- Při prvním startu, když `photos.json` neexistuje, se automaticky převede původních 30 fotek z `public/images` podle `lib/seed/portfolio-seed.json`.
- Úvodní (hero) fotky se vybírají v adminu hvězdičkou, pořadí přetažením nebo šipkami (`hero` v `photos.json`). Starší `photos.json` bez `hero` převezme původních 5 fotek.
- Služby a O mně zatím používají statické JPG z `public/images`.
