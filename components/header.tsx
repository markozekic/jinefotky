"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"

const navItems = [
  { href: "#sluzby", label: "Služby" },
  { href: "#portfolio", label: "Portfolio" },
  { href: "#o-mne", label: "O mně" },
  { href: "#kontakt", label: "Kontakt" },
]

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hideHeader, setHideHeader] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const handlePortfolioFilter = (e: CustomEvent<boolean>) => {
      setHideHeader(e.detail)
    }
    window.addEventListener("portfolioFilterSticky" as any, handlePortfolioFilter)
    return () => window.removeEventListener("portfolioFilterSticky" as any, handlePortfolioFilter)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-background/95 backdrop-blur-md border-b border-border" : "bg-transparent"
      } ${hideHeader ? "-translate-y-full" : "translate-y-0"}`}
    >
      <nav className="container mx-auto px-6 py-5 flex items-center justify-between">
        <Link
          href="/"
          className={`group flex items-baseline gap-1 transition-colors ${
            scrolled ? "text-foreground" : "text-background"
          }`}
        >
          <span className="font-serif text-2xl italic tracking-tight">Jiné</span>
          <span className="text-xs uppercase tracking-[0.3em] font-light">fotky</span>
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden md:flex items-center gap-10">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`text-sm tracking-wide transition-colors ${
                  scrolled ? "text-muted-foreground hover:text-foreground" : "text-background/80 hover:text-background"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile Menu Button */}
        <button
          className={`md:hidden p-2 transition-colors ${scrolled ? "text-foreground" : "text-background"}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background border-b border-border">
          <ul className="container mx-auto px-6 py-6 flex flex-col gap-4">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block py-2 text-foreground" onClick={() => setMobileMenuOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  )
}
