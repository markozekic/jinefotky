"use client"

const steps = [
  {
    number: "01",
    title: "Objednávka",
    description: "Vyplňte formulář nebo mě kontaktujte. Domluvíme termín a místo focení.",
  },
  {
    number: "02",
    title: "Focení",
    description: "Společně probereme styl a vytvoříme fotografie, které vám budou vyhovovat.",
  },
  {
    number: "03",
    title: "Úpravy",
    description: "Profesionální retuš a barevné korekce pro dokonalý výsledek.",
  },
  {
    number: "04",
    title: "Předání",
    description: "Do 14 dnů obdržíte hotové fotografie v plném rozlišení ke stažení.",
  },
]

export function Workflow() {
  return (
    <section id="workflow" className="py-16 md:py-24 bg-secondary/30">
      <div className="container mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4">Proces</p>
          <h2 className="text-3xl md:text-4xl font-light mb-4 text-foreground">Jak to probíhá</h2>
          <p className="text-muted-foreground leading-relaxed">
            Jednoduchý proces od objednávky po předání fotografií.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 w-full justify-center">
          {steps.map((step, index) => (
            <div
              key={step.number}
              className="group relative p-6 bg-background/50 rounded-sm border border-transparent hover:border-border transition-all duration-500 ease-out hover:-translate-y-1"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <span className="block text-4xl font-light text-muted-foreground/30 mb-4 transition-all duration-300 group-hover:text-muted-foreground/50 group-hover:translate-x-1">
                {step.number}
              </span>
              <h3 className="text-lg font-medium mb-2 text-foreground transition-colors duration-300 group-hover:text-foreground/80">
                {step.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              <div className="absolute bottom-0 left-6 right-6 h-px bg-border scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
