import { NextResponse } from "next/server"
import { Resend } from "resend"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const { name, email, phone, service, preferredDate, message } = body

    // Validate required fields
    if (!name || !email || !service || !message) {
      return NextResponse.json({ error: "Vyplňte prosím všechna povinná pole." }, { status: 400 })
    }

    // Service type labels
    const serviceLabels: Record<string, string> = {
      architecture: "Architektura",
      family: "Rodina & Páry",
      pets: "Mazlíčci",
      motorsport: "Motorsport",
      other: "Jiné",
    }

    // Build email content
    const emailContent = `
Nová poptávka z webu

Jméno: ${name}
Email: ${email}
Telefon: ${phone || "Neuvedeno"}
Typ služby: ${serviceLabels[service] || service}
Preferovaný termín: ${preferredDate || "Neuvedeno"}

Zpráva:
${message}
    `.trim()

    const resend = new Resend(process.env.RESEND_API_KEY)
    const { data, error } = await resend.emails.send({
      from: "Web Jine Fotky <web@jinefotky.cz>",
      to: ["marko.zekic@gmail.com"],
      replyTo: email,
      subject: `Nová poptávka: ${serviceLabels[service] || service}`,
      text: emailContent,
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ error: "Chyba při odesílání emailu." }, { status: 500 })
    }

    return NextResponse.json({ success: true, emailId: data?.id })
  } catch (error) {
    console.error("Contact form error:", error)
    return NextResponse.json({ error: "Něco se pokazilo. Zkuste to prosím později." }, { status: 500 })
  }
}
