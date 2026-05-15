import { Link } from "react-router-dom"
import { useDealership } from "@/lib/dealership-context"
import { ArrowRight, ShieldCheck, Gauge, FileCheck, Car } from "lucide-react"

export function Hero() {
  const { settings } = useDealership()
  return (
    <section className="relative bg-foreground text-background overflow-hidden">
      <div className="absolute inset-0 grid-overlay opacity-50" />
      <div className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-accent/15 rounded-full blur-3xl" />

      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10 py-24 lg:py-32 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-7 animate-entrance">
          <div className="flex items-center gap-3">
            <span className="h-1 w-12 bg-accent" />
            <p className="text-[10px] uppercase tracking-[0.4em] text-accent font-bold">{settings.hero_eyebrow}</p>
          </div>
          <h1 className="display-massive text-6xl sm:text-7xl lg:text-9xl">
            CONDUCE.<br />
            <span className="text-accent">ENAMÓRATE.</span><br />
            LLÉVATELO.
          </h1>
          <p className="text-lg text-background/80 max-w-xl leading-relaxed">
            {settings.tagline}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/inventario" className="btn-accent h-12 px-7 text-base">
              Ver inventario
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#financiacion" className="inline-flex items-center justify-center gap-2 border-2 border-background text-background hover:bg-background hover:text-foreground transition px-6 py-2.5 text-sm font-bold uppercase tracking-wider rounded-sm h-12">
              Financiación
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 relative">
          <div className="absolute -inset-4 bg-accent/15 rotate-2 rounded" />
          <div className="relative aspect-[4/5] border-2 border-background/20 grid place-items-center text-center p-8">
            <div>
              <Car className="h-16 w-16 text-accent mx-auto mb-4" strokeWidth={1.2} />
              <p className="font-display text-3xl text-background/40 uppercase">
                Hero photo<br />placeholder
              </p>
              <p className="text-xs text-background/30 mt-2">Reemplaza por una foto<br />del local o del coche estrella</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-background/15">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-background/85">
          {[
            { icon: ShieldCheck, val: "12+", label: "Meses garantía" },
            { icon: Gauge, val: "Km", label: "Honestos siempre" },
            { icon: FileCheck, val: "100%", label: "Vehículos revisados" },
            { icon: Car, val: "+500", label: "Coches entregados" },
          ].map((s) => {
            const Icon = s.icon
            return (
              <div key={s.label} className="flex items-center gap-3">
                <Icon className="h-6 w-6 text-accent" strokeWidth={1.8} />
                <div>
                  <p className="font-display text-3xl text-accent">{s.val}</p>
                  <p className="text-xs uppercase tracking-[0.18em]">{s.label}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
