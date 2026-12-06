"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

import type { PublicPhoto } from "@/lib/photo-types"

// záloha, kdyby v adminu nebyla v hero vybraná žádná fotka
const fallbackImages = [
  { src: "/images/dsc06682.jpg", alt: "Architektura", objectPosition: "center" },
  { src: "/images/dsc07506.jpg", alt: "Noční město", objectPosition: "center" },
]

export function Hero({ photos }: { photos: PublicPhoto[] }) {
  const heroImages = photos.length
    ? photos.map((p) => ({ src: p.full, alt: p.title, objectPosition: p.focus }))
    : fallbackImages
  const [currentImage, setCurrentImage] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroImages.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [heroImages.length])

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Full-screen rotating background images */}
      {heroImages.map((image, index) => (
        <div
          key={`${image.src}-${index}`}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentImage ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={image.src}
            alt={image.alt}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
            className="w-full h-full object-cover"
            style={{ objectPosition: image.objectPosition || "center" }}
          />
          <div className="absolute inset-0 bg-foreground/40" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-tight text-background mb-4">
          <span className="font-serif italic">Jiné</span>
          <span className="text-[0.6em] uppercase tracking-[0.3em] ml-3 font-sans font-light">fotky</span>
        </h1>
        <p className="text-xl md:text-2xl text-background/90 font-light tracking-wide">
          Společně vytvoříme vaše vzpomínky
        </p>
      </div>

      {/* Image indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
        {heroImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentImage(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              index === currentImage ? "bg-background w-8" : "bg-background/50"
            }`}
            aria-label={`Zobrazit obrázek ${index + 1}`}
          />
        ))}
      </div>

      <Link
        href="#sluzby"
        className="absolute bottom-24 left-1/2 -translate-x-1/2 text-background/70 hover:text-background transition-colors hidden md:block"
        aria-label="Scrollovat dolů"
      >
        <svg className="w-6 h-10" viewBox="0 0 24 40" fill="none" stroke="currentColor" strokeWidth={1.5}>
          {/* Mouse body */}
          <rect x="4" y="1" width="16" height="28" rx="8" />
          {/* Animated scroll wheel */}
          <line x1="12" y1="8" x2="12" y2="14" className="animate-scroll-wheel" />
        </svg>
      </Link>
    </section>
  )
}
