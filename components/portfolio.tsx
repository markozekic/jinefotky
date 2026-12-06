"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { cn } from "@/lib/utils"
import { X, ChevronLeft, ChevronRight } from "lucide-react"

import type { Category, PublicPhoto } from "@/lib/photo-types"

export function Portfolio({ categories: cats, photos }: { categories: Category[]; photos: PublicPhoto[] }) {
  const categories = [{ id: "all", label: "Vše" }, ...cats.filter((c) => photos.some((p) => p.categories.includes(c.id)))]
  const portfolioItems = photos

  const [activeCategory, setActiveCategory] = useState("all")
  const [selectedImage, setSelectedImage] = useState<(typeof portfolioItems)[0] | null>(null)
  const [isFilterSticky, setIsFilterSticky] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const filterRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const filteredItems =
    activeCategory === "all" ? portfolioItems : portfolioItems.filter((item) => item.categories.includes(activeCategory))

  const navigateImage = useCallback(
    (direction: "prev" | "next") => {
      if (!selectedImage) return

      const currentIndex = filteredItems.findIndex((item) => item.id === selectedImage.id)
      if (currentIndex === -1) return

      let newIndex: number
      if (direction === "prev") {
        newIndex = currentIndex === 0 ? filteredItems.length - 1 : currentIndex - 1
      } else {
        newIndex = currentIndex === filteredItems.length - 1 ? 0 : currentIndex + 1
      }

      setSelectedImage(filteredItems[newIndex])
    },
    [selectedImage, filteredItems],
  )

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedImage) return

      if (e.key === "ArrowLeft") {
        e.preventDefault()
        navigateImage("prev")
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        navigateImage("next")
      } else if (e.key === "Escape") {
        setSelectedImage(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedImage, navigateImage])

  useEffect(() => {
    const handleScroll = () => {
      if (sectionRef.current && filterRef.current) {
        const sectionRect = sectionRef.current.getBoundingClientRect()
        const filterOffsetFromSection = filterRef.current.offsetTop - sectionRef.current.offsetTop

        const filterShouldBeSticky = sectionRect.top + filterOffsetFromSection <= 0
        const sectionEnding = sectionRect.bottom <= window.innerHeight

        const newIsFilterSticky = filterShouldBeSticky && !sectionEnding
        setIsFilterSticky(newIsFilterSticky)

        window.dispatchEvent(new CustomEvent("portfolioFilterSticky", { detail: newIsFilterSticky }))
      }
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId)
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }

  const columns: (typeof portfolioItems)[] = [[], [], []]
  filteredItems.forEach((item, index) => {
    columns[index % 3].push(item)
  })

  const renderPhotoItem = (item: (typeof portfolioItems)[0]) => (
    <div key={item.id} className="group relative overflow-hidden cursor-pointer" onClick={() => setSelectedImage(item)}>
      <div className={cn("relative w-full", item.aspect === "portrait" ? "aspect-[2/3]" : "aspect-[3/2]")}>
        <img
          src={item.thumb}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          style={{ objectPosition: item.focus }}
        />
      </div>
    </div>
  )

  return (
    <section id="portfolio" ref={sectionRef} className="py-24 md:py-32 bg-background">
      <div className="container mx-auto px-6">
        <div className="mb-12">
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4">Portfolio</p>
          <h2 className="text-3xl md:text-4xl font-light mb-4 text-foreground">Vybrané práce</h2>
          <p className="text-muted-foreground max-w-xl">
            Nahlédněte do mého portfolia a objevte příběhy zachycené objektivem.
          </p>
        </div>

        <div
          ref={filterRef}
          className={cn(
            "sticky top-0 z-40 -mx-6 px-6 py-4 mb-8 transition-all duration-300",
            isFilterSticky ? "bg-background/95 backdrop-blur-md border-b border-border" : "bg-transparent",
          )}
        >
          <div className="flex items-center gap-6">
            {categories.map((category, index) => (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.id)}
                className={cn(
                  "text-sm transition-colors relative",
                  activeCategory === category.id ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {category.label}
                {activeCategory === category.id && (
                  <span className="absolute -bottom-1 left-0 right-0 h-px bg-foreground" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <div ref={scrollRef} className="max-h-[1200px] overflow-y-auto" style={{ scrollbarWidth: "none" }}>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {columns.map((column, columnIndex) => (
                <div key={columnIndex} className="flex flex-col gap-2">
                  {column.map(renderPhotoItem)}
                </div>
              ))}
            </div>
          </div>
          <div
            className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
            style={{
              background: "linear-gradient(to bottom, transparent 0%, var(--background) 100%)",
            }}
          />
        </div>

        <p className="text-center text-muted-foreground text-sm mt-4">Scrollujte dolů pro další fotografie</p>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 animate-in fade-in duration-300"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 text-white hover:text-gray-300 transition-colors z-10"
            aria-label="Zavřít náhled"
          >
            <X className="w-8 h-8" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation()
              navigateImage("prev")
            }}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors z-10 p-2"
            aria-label="Předchozí fotografie"
          >
            <ChevronLeft className="w-10 h-10 md:w-12 md:h-12" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation()
              navigateImage("next")
            }}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors z-10 p-2"
            aria-label="Další fotografie"
          >
            <ChevronRight className="w-10 h-10 md:w-12 md:h-12" />
          </button>

          <div
            className="relative max-w-5xl max-h-[90vh] animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.full}
              alt={selectedImage.title}
              className="max-w-full max-h-[85vh] object-contain"
            />
            <div className="text-white text-center mt-4">
              <p className="text-lg font-medium">{selectedImage.title}</p>
              <p className="text-sm text-white/60 mt-1">
                {filteredItems.findIndex((item) => item.id === selectedImage.id) + 1} / {filteredItems.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
