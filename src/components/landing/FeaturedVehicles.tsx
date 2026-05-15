import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import {
  formatPrice, formatKm, FUEL_LABELS, TRANSMISSION_LABELS, CONDITION_LABELS, cn,
} from "@/lib/utils"
import { Car, Loader2, ArrowRight, Calendar, Gauge, Fuel } from "lucide-react"

interface Vehicle {
  id: string
  stock_number: string
  make: string
  model: string
  variant: string
  year: number
  kilometers: number
  fuel_type: string
  transmission: string
  body_type: string
  condition: string
  price_cents: number
  previous_price_cents: number | null
  monthly_finance_cents: number | null
  status: string
  cover_image_url: string
  is_featured: boolean
}

export function FeaturedVehicles() {
  const [items, setItems] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dypai.api
      .get("list-vehicles-public", { params: { featured_only: true, limit: 6 } })
      .then(({ data }) => {
        const row = Array.isArray(data) ? data[0] : data
        setItems(row?.vehicles ?? [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <section id="inventario" className="py-20 lg:py-28 border-b border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="editorial-eyebrow mb-2">Destacados</p>
            <h2 className="display-massive text-4xl lg:text-6xl">SELECCIÓN DE LA CASA</h2>
          </div>
          <Link to="/inventario" className="hidden md:inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider hover:text-accent">
            Ver todos <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-foreground/20 rounded">
            <Car className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">Aún no hay vehículos destacados.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((v) => (
              <Link key={v.id} to={`/coche/${v.id}`} className="vehicle-card flex flex-col">
                <div className="aspect-[16/10] bg-secondary relative overflow-hidden">
                  {v.cover_image_url ? (
                    <img src={v.cover_image_url} alt={`${v.make} ${v.model}`} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full grid place-items-center">
                      <Car className="h-12 w-12 text-muted-foreground" strokeWidth={1.2} />
                    </div>
                  )}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-foreground text-background text-[9px] uppercase tracking-wider font-bold px-2 py-1">{CONDITION_LABELS[v.condition]}</span>
                    {v.status === "reserved" && <span className="bg-warning text-warning-foreground text-[9px] uppercase tracking-wider font-bold px-2 py-1">Reservado</span>}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <h3 className="font-display text-xl tracking-tight uppercase line-clamp-1">{v.make} {v.model}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1 mb-3">{v.variant}</p>

                  <div className="grid grid-cols-3 gap-2 my-3 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <div className="flex items-center gap-1"><Calendar className="h-3 w-3" />{v.year}</div>
                    <div className="flex items-center gap-1"><Gauge className="h-3 w-3" />{formatKm(v.kilometers)}</div>
                    <div className="flex items-center gap-1"><Fuel className="h-3 w-3" />{FUEL_LABELS[v.fuel_type]}</div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-foreground/10 flex items-baseline justify-between">
                    <div>
                      <p className="price-tag">{formatPrice(v.price_cents)}</p>
                      {v.previous_price_cents && v.previous_price_cents > v.price_cents && (
                        <p className="text-xs text-muted-foreground line-through num">{formatPrice(v.previous_price_cents)}</p>
                      )}
                    </div>
                    {v.monthly_finance_cents && (
                      <p className="text-xs text-accent font-bold">{formatPrice(v.monthly_finance_cents)}/mes</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
