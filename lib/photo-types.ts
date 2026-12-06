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
export type Db = { categories: Category[]; photos: Photo[] }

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
