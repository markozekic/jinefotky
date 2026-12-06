export function About() {
  return (
    <section id="o-mne" className="py-24 md:py-32 bg-secondary/30 relative overflow-hidden">
      {/* Subtle background illustration - tripod */}
      <div className="absolute bottom-0 -left-20 opacity-[0.03] pointer-events-none">
        <svg className="w-72 h-72" viewBox="0 0 100 120" fill="none">
          <rect x="30" y="5" width="40" height="25" rx="3" stroke="currentColor" strokeWidth="1" />
          <circle cx="55" cy="17" r="8" stroke="currentColor" strokeWidth="0.8" />
          <circle cx="55" cy="17" r="5" stroke="currentColor" strokeWidth="0.5" />
          <circle cx="50" cy="38" r="6" stroke="currentColor" strokeWidth="0.8" />
          <rect x="47" y="46" width="6" height="20" stroke="currentColor" strokeWidth="0.8" />
          <line x1="45" y1="70" x2="15" y2="115" stroke="currentColor" strokeWidth="1" />
          <line x1="50" y1="70" x2="50" y2="115" stroke="currentColor" strokeWidth="1" />
          <line x1="55" y1="70" x2="85" y2="115" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center max-w-6xl mx-auto">
          <div className="relative aspect-[4/5] lg:aspect-[3/4]">
            <img src="/images/about-portrait.jpg" alt="Marko Zekić - fotograf" className="w-full h-full object-cover" />
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4">O mně</p>
            <h2 className="text-3xl md:text-4xl font-light mb-8 text-foreground">Marko Zekić</h2>

            <div className="space-y-5 text-muted-foreground leading-relaxed">
              <p>
                Už od dětství mě fascinoval svět za objektivem. Co začalo jako koníček, se postupně proměnilo v životní
                vášeň a povolání.
              </p>
              <p>
                Specializuji se na architekturu, rodinné focení, mazlíčky a motorsport. Mým cílem je zachytit autentické
                emoce a vytvořit fotografie, které budete s láskou prohlížet i za mnoho let.
              </p>
              <p>
                Věřím, že nejlepší fotografie vznikají v přirozené atmosféře. Proto kladu velký důraz na komunikaci a
                snažím se vytvořit příjemné prostředí pro každé focení.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
