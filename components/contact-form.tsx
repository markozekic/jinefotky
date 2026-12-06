"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { X, CheckCircle, Loader2, Mail, Phone, MessageSquare, CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { cs } from "date-fns/locale"
import { cn } from "@/lib/utils"

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [preferredDate, setPreferredDate] = useState<Date | undefined>(undefined)
  const [consentError, setConsentError] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!consent) {
      setConsentError(true)
      return
    }
    setConsentError(false)

    setIsSubmitting(true)
    setError(null)

    const formData = new FormData(e.currentTarget)

    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      service: formData.get("service"),
      preferredDate: preferredDate ? format(preferredDate, "d. M. yyyy", { locale: cs }) : null,
      message: formData.get("message"),
    }
    console.log("[v0] Submitting form with data:", payload)

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      console.log("[v0] Response:", response.status, data)

      if (response.ok) {
        setIsSubmitted(true)
      } else {
        setError(data.error || "Něco se pokazilo. Zkuste to prosím později.")
      }
    } catch (error) {
      console.error("[v0] Error submitting form:", error)
      setError("Chyba připojení. Zkuste to prosím později.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <section id="kontakt" className="py-24 md:py-32 bg-background">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground mb-4">Kontakt</p>
              <h2 className="text-3xl md:text-4xl font-light text-foreground">Pojďme spolupracovat</h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
              {/* Email card */}
              <a
                href="mailto:marko.zekic@gmail.com"
                className="group relative p-6 bg-secondary/30 rounded-sm border border-transparent hover:border-border transition-all duration-500 ease-out hover:-translate-y-1 w-full"
              >
                <span className="block text-4xl font-light text-muted-foreground/30 mb-3 transition-transform duration-500 group-hover:translate-x-1">
                  <Mail className="w-8 h-8" />
                </span>
                <span className="block text-sm uppercase tracking-wider text-muted-foreground mb-1">Email</span>
                <span className="block text-foreground font-light">marko.zekic@gmail.com</span>
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-foreground/20 transition-all duration-500 group-hover:w-full" />
              </a>

              {/* Phone card */}
              <a
                href="tel:+420777720802"
                className="group relative p-6 bg-secondary/30 rounded-sm border border-transparent hover:border-border transition-all duration-500 ease-out hover:-translate-y-1 w-full"
              >
                <span className="block text-4xl font-light text-muted-foreground/30 mb-3 transition-transform duration-500 group-hover:translate-x-1">
                  <Phone className="w-8 h-8" />
                </span>
                <span className="block text-sm uppercase tracking-wider text-muted-foreground mb-1">Telefon</span>
                <span className="block text-foreground font-light">+420 777 720 802</span>
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-foreground/20 transition-all duration-500 group-hover:w-full" />
              </a>

              {/* Message card */}
              <button
                onClick={() => setIsModalOpen(true)}
                className="group relative p-6 bg-secondary/30 rounded-sm border border-transparent hover:border-border transition-all duration-500 ease-out hover:-translate-y-1 w-full text-left"
              >
                <span className="block text-4xl font-light text-muted-foreground/30 mb-3 transition-transform duration-500 group-hover:translate-x-1">
                  <MessageSquare className="w-8 h-8" />
                </span>
                <span className="block text-sm uppercase tracking-wider text-muted-foreground mb-1">Zpráva</span>
                <span className="block text-foreground font-light">Napsat poptávku</span>
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-foreground/20 transition-all duration-500 group-hover:w-full" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-background rounded-2xl p-6 md:p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-medium text-foreground">Napsat zprávu</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {isSubmitted ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-foreground mx-auto mb-4" />
                <h3 className="text-xl font-medium mb-2 text-foreground">Děkuji za zprávu!</h3>
                <p className="text-muted-foreground">Ozvu se vám co nejdříve.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-foreground text-sm">
                      Jméno *
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      required
                      placeholder="Jan Novák"
                      className="bg-background border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground text-sm">
                      Email *
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="jan@email.cz"
                      className="bg-background border-border"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-foreground text-sm">
                      Telefon
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+420 123 456 789"
                      className="bg-background border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="service" className="text-foreground text-sm">
                      Typ služby *
                    </Label>
                    <Select name="service" required>
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Vyberte službu" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="architecture">Architektura</SelectItem>
                        <SelectItem value="family">Rodina & Páry</SelectItem>
                        <SelectItem value="pets">Mazlíčci</SelectItem>
                        <SelectItem value="motorsport">Motorsport</SelectItem>
                        <SelectItem value="other">Jiné</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-foreground text-sm">
                    Zpráva *
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    placeholder="Popište vaši představu..."
                    className="bg-background border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-foreground text-sm">Preferovaný termín</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal bg-background border-border",
                          !preferredDate && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {preferredDate ? format(preferredDate, "d. MMMM yyyy", { locale: cs }) : "Vyberte datum"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={preferredDate}
                        onSelect={setPreferredDate}
                        locale={cs}
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        modifiers={{
                          today: new Date(),
                        }}
                        modifiersClassNames={{
                          today: "bg-red-500 text-white hover:bg-red-600",
                        }}
                        className="rounded-md border"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent"
                    checked={consent}
                    onCheckedChange={(checked) => {
                      setConsent(checked === true)
                      if (checked === true) setConsentError(false)
                    }}
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="consent"
                    className="text-sm text-muted-foreground font-normal leading-relaxed cursor-pointer"
                  >
                    Souhlasím se zpracováním osobních údajů za účelem vyřízení poptávky. *
                  </Label>
                </div>

                {consentError && (
                  <p className="text-xs text-red-500">Prosíme o potvrzení souhlasu se zpracováním osobních údajů.</p>
                )}

                {error && <p className="text-sm text-red-500">{error}</p>}

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Odesílám...
                    </>
                  ) : (
                    "Odeslat poptávku"
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
