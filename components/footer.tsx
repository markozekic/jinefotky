import Link from "next/link"
import { Instagram } from "lucide-react"

export function Footer() {
  return (
    <footer className="py-12 bg-foreground text-background">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <Link href="/" className="text-2xl font-medium tracking-tight">
              <span className="font-serif italic">Jiné</span>
              <span className="text-[0.6em] uppercase tracking-[0.3em] ml-2 font-sans font-light">FOTKY</span>
            </Link>
            <p className="mt-2 text-background/60 text-sm">Marko Zekić | Praha</p>
          </div>

          <nav className="flex flex-wrap gap-6 text-sm">
            <Link href="#sluzby" className="text-background/60 hover:text-background transition-colors">
              Služby
            </Link>
            <Link href="#portfolio" className="text-background/60 hover:text-background transition-colors">
              Portfolio
            </Link>
            <Link href="#o-mne" className="text-background/60 hover:text-background transition-colors">
              O mně
            </Link>
            <Link href="#kontakt" className="text-background/60 hover:text-background transition-colors">
              Kontakt
            </Link>
          </nav>

          <div className="flex gap-3">
            <a
              href="https://www.instagram.com/jine_fotky/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-background/60 hover:text-background transition-colors p-2 hover:bg-background/10 rounded-sm"
              aria-label="Instagram"
            >
              <Instagram className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-background/10 text-center text-background/40 text-sm">
          © {new Date().getFullYear()} Jiné fotky. Všechna práva vyhrazena.
        </div>
      </div>
    </footer>
  )
}
