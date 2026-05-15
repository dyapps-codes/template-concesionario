import { Calculator, Banknote, Repeat, ShieldCheck } from "lucide-react"

const benefits = [
  { icon: Calculator, title: "Simulador rápido", desc: "Calcula tu cuota en menos de un minuto desde la ficha de cada vehículo." },
  { icon: Banknote, title: "Hasta 84 meses", desc: "Trabajamos con varias entidades para conseguirte la mejor cuota mensual." },
  { icon: Repeat, title: "Aceptamos tu coche", desc: "Tasación gratuita de tu vehículo actual. Lo descontamos del nuevo." },
  { icon: ShieldCheck, title: "Pre-aprobación 48h", desc: "Te decimos rápido si entras y cuánto antes de que vengas a recogerlo." },
]

export function Financing() {
  return (
    <section id="financiacion" className="py-20 lg:py-28 bg-secondary border-b border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="max-w-2xl mb-12">
          <p className="editorial-eyebrow mb-2">Financiación</p>
          <h2 className="display-massive text-4xl lg:text-6xl">
            CONDUCE AHORA.<br />
            <span className="text-accent">PAGA CÓMODO.</span>
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {benefits.map((b) => {
            const Icon = b.icon
            return (
              <div key={b.title} className="bg-background border border-foreground/10 p-6 hover-lift">
                <Icon className="h-7 w-7 text-accent mb-4" strokeWidth={1.6} />
                <h3 className="font-display text-xl uppercase tracking-tight mb-1">{b.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{b.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
