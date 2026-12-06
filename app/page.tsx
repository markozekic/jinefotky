import { Header } from "@/components/header"
import { Hero } from "@/components/hero"
import { Services } from "@/components/services"
import { Portfolio } from "@/components/portfolio"
import { About } from "@/components/about"
import { ContactForm } from "@/components/contact-form"
import { Footer } from "@/components/footer"
import { Workflow } from "@/components/workflow"
import { ScrollToTop } from "@/components/scroll-to-top"
import { getPublicPortfolio } from "@/lib/photos"

// Portfolio se čte při každém požadavku ze serveru, nové fotky jsou vidět hned.
export const dynamic = "force-dynamic"

export default async function Home() {
  const portfolio = await getPublicPortfolio()
  return (
    <main className="min-h-screen">
      <Header />
      <Hero photos={portfolio.hero} />
      <Services />
      <Workflow />
      <Portfolio categories={portfolio.categories} photos={portfolio.photos} />
      <About />
      <ContactForm />
      <Footer />
      <ScrollToTop />
    </main>
  )
}
