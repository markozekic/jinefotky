import "server-only"
import { promises as fs } from "node:fs"
import path from "node:path"
import { randomBytes } from "node:crypto"
import sharp from "sharp"
import seed from "./seed/portfolio-seed.json"

// Fotky a jejich seznam žijí mimo Docker image, v DATA_DIR (na serveru /srv/jinefotky/data).
export const DATA_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || path.join(process.cwd(), "data"))
const PHOTOS_DIR = path.join(DATA_DIR, "photos")
const DB_FILE = path.join(DATA_DIR, "photos.json")

export const SIZES = { thumb: 900, full: 2200 } as const
export type Size = keyof typeof SIZES

import type { Category, Db, Focus, Photo, PublicPhoto } from "./photo-types"
export type { Category, Db, Focus, Photo, PublicPhoto }

export function photoUrl(id: string, size: Size) {
  return `/media/${id}-${size}.webp`
}

export function photoFile(name: string) {
  // jen názvy, které sami generujeme: <id>-<size>.webp
  if (!/^[a-z0-9-]+-(thumb|full)\.webp$/.test(name)) return null
  return path.join(PHOTOS_DIR, name)
}

let cache: { mtimeMs: number; db: Db } | null = null
let seeding: Promise<void> | null = null
// všechny zápisy jdou za sebou, aby se dva requesty nepřepsaly
let writeChain: Promise<unknown> = Promise.resolve()

async function exists(p: string) {
  return fs.stat(p).then(
    () => true,
    () => false,
  )
}

export async function readDb(): Promise<Db> {
  if (!(await exists(DB_FILE))) {
    seeding ??= seedFromBundledImages().finally(() => (seeding = null))
    await seeding
  }
  const stat = await fs.stat(DB_FILE)
  if (cache && cache.mtimeMs === stat.mtimeMs) return cache.db
  const db = JSON.parse(await fs.readFile(DB_FILE, "utf8")) as Db
  // starší photos.json ještě hero nemá: převezmeme původních 5 fotek
  if (!Array.isArray(db.hero)) {
    const ids = new Set(db.photos.map((p) => p.id))
    db.hero = seed.hero.filter((id) => ids.has(id))
  }
  cache = { mtimeMs: stat.mtimeMs, db }
  return db
}

async function writeDb(db: Db) {
  const tmp = `${DB_FILE}.${randomBytes(4).toString("hex")}.tmp`
  await fs.writeFile(tmp, JSON.stringify(db, null, 2))
  await fs.rename(tmp, DB_FILE)
  cache = null
}

/** Načte DB, nechá ji upravit a uloží. Zápisy se řadí do fronty. */
export function updateDb<T>(fn: (db: Db) => T | Promise<T>): Promise<T> {
  const run = writeChain.then(async () => {
    const db = structuredClone(await readDb())
    const result = await fn(db)
    await writeDb(db)
    return result
  })
  writeChain = run.catch(() => {})
  return run
}

export async function getPublicPortfolio(): Promise<{
  categories: Category[]
  photos: PublicPhoto[]
  hero: PublicPhoto[]
}> {
  const db = await readDb()
  const byId = new Map(db.photos.map((p) => [p.id, p]))
  return {
    categories: db.categories,
    photos: db.photos.filter((p) => !p.hidden).map(toPublic),
    // do hero může jít i fotka skrytá z portfolia
    hero: db.hero.flatMap((id) => {
      const p = byId.get(id)
      return p ? [toPublic(p)] : []
    }),
  }
}

export function toPublic(p: Photo): PublicPhoto {
  return {
    id: p.id,
    title: p.title,
    categories: p.categories,
    aspect: p.height > p.width ? "portrait" : "landscape",
    focus: p.focus,
    thumb: photoUrl(p.id, "thumb"),
    full: photoUrl(p.id, "full"),
  }
}

export function newId() {
  return `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`
}

/**
 * Převede fotku do WebP ve dvou velikostech. Otočí podle EXIF a metadata (vč. GPS) zahodí –
 * sharp je bez .keepMetadata() do výstupu nekopíruje.
 */
export async function processImage(input: Buffer, id: string) {
  await fs.mkdir(PHOTOS_DIR, { recursive: true })
  const base = sharp(input, { failOn: "error" }).rotate()
  const meta = await base.clone().metadata()
  let width = 0
  let height = 0
  for (const [size, px] of Object.entries(SIZES) as [Size, number][]) {
    const info = await base
      .clone()
      .resize({ width: px, height: px, fit: "inside", withoutEnlargement: true })
      .webp({ quality: size === "thumb" ? 78 : 84 })
      .toFile(path.join(PHOTOS_DIR, `${id}-${size}.webp`))
    if (size === "full") {
      width = info.width
      height = info.height
    }
  }
  if (!width) {
    width = meta.width ?? 0
    height = meta.height ?? 0
  }
  return { width, height }
}

export async function deleteImageFiles(id: string) {
  for (const size of Object.keys(SIZES)) {
    await fs.rm(path.join(PHOTOS_DIR, `${id}-${size}.webp`), { force: true })
  }
}

/** První start: převede původních 30 fotek z public/images do nového úložiště. */
async function seedFromBundledImages() {
  await fs.mkdir(DATA_DIR, { recursive: true })
  const imagesDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "images")
  const photos: Photo[] = []
  const now = Date.now()
  for (const [i, item] of seed.photos.entries()) {
    const id = item.file.replace(/\.jpe?g$/i, "").toLowerCase().replace(/[^a-z0-9-]/g, "-")
    try {
      const buf = await fs.readFile(path.join(imagesDir, item.file))
      const { width, height } = await processImage(buf, id)
      photos.push({
        id,
        title: item.title,
        categories: item.categories,
        width,
        height,
        focus: (item as { focus?: Focus }).focus ?? "center",
        hidden: false,
        createdAt: new Date(now - i * 1000).toISOString(),
      })
    } catch (err) {
      console.error(`[photos] seed: ${item.file} se nepodařilo převést`, err)
    }
  }
  await writeDb({ categories: seed.categories, photos, hero: seed.hero.filter((id) => photos.some((p) => p.id === id)) })
  console.log(`[photos] seed hotový: ${photos.length} fotek v ${DATA_DIR}`)
}

export function slugify(label: string) {
  return label
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}
