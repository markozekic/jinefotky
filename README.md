# jinefotky.cz

Web Marko Zekić – Jiné fotky. Next.js 16 (App Router), Tailwind 4, shadcn/ui. Kontaktní formulář posílá e-mail přes Resend (`app/api/contact/route.ts`).

## Lokálně

```bash
npm install
cp .env.example .env.local   # doplnit RESEND_API_KEY
npm run dev
```

## Produkce (VPS)

Build běží jako `output: "standalone"`, obraz se staví z `Dockerfile`:

```bash
docker build -t jinefotky .
docker run -d --name jinefotky --restart unless-stopped \
  -e RESEND_API_KEY=... -p 127.0.0.1:3000:3000 jinefotky
```

Před kontejnerem stojí reverzní proxy na VPS (TLS + doména jinefotky.cz / www).
