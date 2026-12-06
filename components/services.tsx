import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

const services = [
  {
    title: "Architektura",
    description: "Interiéry a exteriéry pro realitní kanceláře a architekty.",
    price: "od 8 000 Kč",
    image: "/images/dsc06682.jpg",
  },
  {
    title: "Motorsport",
    description: "Dynamické záběry z automobilových a motocyklových závodů.",
    price: "od 5 000 Kč",
    image: "/images/dscf0122.jpg",
  },
  {
    title: "Rodina & Páry",
    description: "Přirozené fotografie rodin a párů v ateliéru nebo exteriéru.",
    price: "od 3 500 Kč",
    image: "/images/dsc06995.jpg",
    imagePosition: "top",
  },
  {
    title: "Mazlíčci",
    description: "Ateliérové i venkovní focení psů a dalších mazlíčků.",
    price: "od 3 000 Kč",
    image: "/images/dsc07347-2.jpg",
    imagePosition: "top",
  },
]

export function Services() {
  return (
    <section id="sluzby" className="py-24 md:py-32 bg-background relative overflow-hidden">
      <div className="absolute top-1/2 -right-32 -translate-y-1/2 opacity-[0.03] pointer-events-none">
        <svg className="w-96 h-96" viewBox="0 0 200 130" fill="none">
          <rect x="30" y="35" width="140" height="80" rx="6" stroke="currentColor" strokeWidth="1" />
          <circle cx="115" cy="75" r="35" stroke="currentColor" strokeWidth="1" />
          <circle cx="115" cy="75" r="25" stroke="currentColor" strokeWidth="0.5" />
          <circle cx="115" cy="75" r="15" stroke="currentColor" strokeWidth="0.5" />
          <path d="M60 35 L60 20 Q60 15 65 15 L115 15 Q120 15 120 20 L120 35" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="container mx-auto px-6">
        <div className="max-w-2xl mb-16">
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4">Služby</p>
          <h2 className="text-3xl md:text-4xl font-light mb-4 text-foreground">Co fotím</h2>
          <p className="text-muted-foreground leading-relaxed">
            Specializuji se na autentické zachycení okamžiků, které vám zůstanou navždy.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {services.map((service) => (
            <Link key={service.title} href="#kontakt" className="group block">
              <div className="relative aspect-[4/3] overflow-hidden mb-4">
                <Image
                  src={service.image || "/placeholder.svg"}
                  alt={service.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  style={{ objectPosition: service.imagePosition || "center" }}
                />
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-medium mb-1 text-foreground group-hover:text-muted-foreground transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{service.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm text-muted-foreground">{service.price}</span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
