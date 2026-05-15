import { Link } from "react-router-dom"
import { useDealership } from "@/lib/dealership-context"
import { Car } from "lucide-react"

export function Footer() {
  const { settings } = useDealership()
  return (
    <footer className="bg-foreground text-background">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-14">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-12 w-12 grid place-items-center bg-accent text-accent-foreground">
            <Car className="h-6 w-6" strokeWidth={2.4} />
          </div>
          <div className="leading-tight">
            <p className="text-[9px] uppercase tracking-[0.42em] text-background/55">{settings.brands}</p>
            <p className="font-display text-2xl">{settings.dealership_name.toUpperCase()}</p>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-8 border-t border-background/15 pt-10">
          <div className="space-y-2 text-sm">
            <h4 className="text-[10px] uppercase tracking-[0.32em] text-accent font-bold">Inventario</h4>
            <ul className="space-y-1.5 text-background/80">
              <li><Link to="/inventario" className="hover:text-accent">Todos los vehículos</Link></li>
              <li><Link to="/inventario?condition=km0" className="hover:text-accent">Km 0</Link></li>
              <li><Link to="/inventario?condition=used" className="hover:text-accent">Ocasión</Link></li>
              <li><Link to="/inventario?fuel_type=electric" className="hover:text-accent">Eléctricos</Link></li>
            </ul>
          </div>
          <div className="space-y-2 text-sm">
            <h4 className="text-[10px] uppercase tracking-[0.32em] text-accent font-bold">Contacto</h4>
            <ul className="space-y-1.5 text-background/80">
              <li>{settings.address}</li>
              <li><a href={`tel:${settings.contact_phone}`} className="hover:text-accent num">{settings.contact_phone}</a></li>
              <li><a href={`mailto:${settings.contact_email}`} className="hover:text-accent">{settings.contact_email}</a></li>
            </ul>
          </div>
          <div className="space-y-2 text-sm">
            <h4 className="text-[10px] uppercase tracking-[0.32em] text-accent font-bold">Horario</h4>
            <p className="text-background/80 whitespace-pre-line">{settings.opening_hours}</p>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-background/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] uppercase tracking-[0.32em] text-background/55">
          <span>© {new Date().getFullYear()} {settings.dealership_name}</span>
          <Link to="/login" className="hover:text-accent">Acceso staff</Link>
        </div>
      </div>
    </footer>
  )
}
