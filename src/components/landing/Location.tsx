import { useDealership } from "@/lib/dealership-context"
import { MapPin, Clock, Phone, Mail, MessageCircle } from "lucide-react"

export function Location() {
  const { settings } = useDealership()
  return (
    <section id="visita" className="py-20 lg:py-28 border-b border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        <div className="space-y-6">
          <p className="editorial-eyebrow">Visítanos</p>
          <h2 className="display-massive text-4xl lg:text-6xl">
            VEN A VERLOS<br />
            <span className="text-accent">DE CERCA.</span>
          </h2>
          <ul className="space-y-4 text-base">
            <li className="flex items-start gap-3">
              <div className="h-10 w-10 shrink-0 bg-foreground text-accent grid place-items-center"><MapPin className="h-4 w-4" /></div>
              <div>
                <p className="font-bold">Dirección</p>
                <p className="text-sm text-muted-foreground">{settings.address}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="h-10 w-10 shrink-0 bg-foreground text-accent grid place-items-center"><Clock className="h-4 w-4" /></div>
              <div>
                <p className="font-bold">Horario</p>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{settings.opening_hours}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="h-10 w-10 shrink-0 bg-foreground text-accent grid place-items-center"><Phone className="h-4 w-4" /></div>
              <div>
                <p className="font-bold">Teléfono</p>
                <a href={`tel:${settings.contact_phone}`} className="text-sm hover:text-accent num">{settings.contact_phone}</a>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="h-10 w-10 shrink-0 bg-foreground text-accent grid place-items-center"><Mail className="h-4 w-4" /></div>
              <div>
                <p className="font-bold">Email</p>
                <a href={`mailto:${settings.contact_email}`} className="text-sm hover:text-accent">{settings.contact_email}</a>
              </div>
            </li>
            {settings.whatsapp && (
              <li className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 bg-foreground text-accent grid place-items-center"><MessageCircle className="h-4 w-4" /></div>
                <div>
                  <p className="font-bold">WhatsApp</p>
                  <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-sm hover:text-accent">
                    Envíanos un mensaje
                  </a>
                </div>
              </li>
            )}
          </ul>
        </div>
        <div className="aspect-square bg-secondary grid place-items-center text-center p-8">
          <div>
            <MapPin className="h-12 w-12 text-accent mx-auto mb-4" strokeWidth={1.2} />
            <p className="font-display text-2xl text-muted-foreground uppercase">
              Embed real<br />de Google Maps
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
