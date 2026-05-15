import { Link, useLocation } from "react-router-dom"
import { useState } from "react"
import { Menu as MenuIcon, X, Phone, Car } from "lucide-react"
import { useDealership } from "@/lib/dealership-context"
import { cn } from "@/lib/utils"

const navLinks = [
  { to: "/", label: "Inicio" },
  { to: "/inventario", label: "Inventario" },
  { to: "/#financiacion", label: "Financiación" },
  { to: "/#visita", label: "Visítanos" },
]

export function Header() {
  const { settings } = useDealership()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  return (
    <header className="bg-background/95 backdrop-blur sticky top-0 z-40 border-b border-foreground/10">
      {settings.announcement && (
        <div className="bg-foreground text-background py-2 text-[10px] uppercase tracking-[0.32em] text-center px-4">
          {settings.announcement}
        </div>
      )}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-6">
        <button onClick={() => setMobileOpen(true)} className="lg:hidden h-10 w-10 grid place-items-center -ml-2">
          <MenuIcon className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center gap-3">
          <div className="h-11 w-11 grid place-items-center bg-accent text-accent-foreground">
            <Car className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <p className="text-[9px] uppercase tracking-[0.42em] text-muted-foreground">{settings.brands}</p>
            <p className="font-display text-2xl tracking-tight">{settings.dealership_name.toUpperCase()}</p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-xs uppercase tracking-[0.18em] font-bold">
          {navLinks.map((l) => {
            const active = location.pathname + location.hash === l.to || location.pathname === l.to
            return (
              <a key={l.to} href={l.to} className={cn("hover:text-accent transition-colors", active && "text-accent")}>
                {l.label}
              </a>
            )
          })}
        </nav>

        <a href={`tel:${settings.contact_phone}`} className="btn-accent hidden lg:inline-flex">
          <Phone className="h-3.5 w-3.5" />
          <span className="hidden xl:inline num">{settings.contact_phone}</span>
          <span className="xl:hidden">Llamar</span>
        </a>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-background border-l border-foreground/10 p-6 animate-slide-in-left">
            <button onClick={() => setMobileOpen(false)} className="h-8 w-8 grid place-items-center ml-auto block">
              <X className="h-5 w-5" />
            </button>
            <nav className="mt-8 flex flex-col gap-4">
              {navLinks.map((l) => (
                <a key={l.to} href={l.to} onClick={() => setMobileOpen(false)} className="font-display text-3xl hover:text-accent">
                  {l.label.toUpperCase()}
                </a>
              ))}
              <a href={`tel:${settings.contact_phone}`} className="btn-accent justify-center mt-4">
                <Phone className="h-4 w-4" />
                {settings.contact_phone}
              </a>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
