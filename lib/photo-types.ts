// Typy sdílené mezi serverem a klientem (lib/photos.ts je jen pro server).
export type Category = { id: string; label: string }
export type Focus = "center" | "top" | "bottom"
export type Photo = {
  id: string
  title: string
  categories: string[]
  width: number
  height: number
  focus: Focus
  hidden: boolean
  createdAt: string
}
/** hero = id fotek v úvodní sekci v pořadí, v jakém se střídají */
export type Db = { categories: Category[]; photos: Photo[]; hero: string[] }

/** Veřejná podoba fotky pro portfolio. */
export type PublicPhoto = {
  id: string
  title: string
  categories: string[]
  aspect: "portrait" | "landscape"
  focus: Focus
  thumb: string
  full: string
}
