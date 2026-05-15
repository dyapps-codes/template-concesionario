import { useEffect, useState, useCallback } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import {
  formatPrice, formatKm, FUEL_LABELS, CONDITION_LABELS, BODY_TYPE_LABELS, cn,
} from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Car, Loader2, Search, Calendar, Gauge, Fuel, X, SlidersHorizontal } from "lucide-react"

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
}
interface Facets {
  makes: string[]
  total_available: number
  min_price: number
  max_price: number
}

const selectClass = cn("flex h-10 w-full border border-foreground/20 bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")

export function Inventory() {
  const [sp, setSp] = useSearchParams()
  const [items, setItems] = useState<Vehicle[]>([])
  const [facets, setFacets] = useState<Facets | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileFilters, setMobileFilters] = useState(false)

  const search = sp.get("search") ?? ""
  const condition = sp.get("condition") ?? ""
  const make = sp.get("make") ?? ""
  const fuel_type = sp.get("fuel_type") ?? ""
  const body_type = sp.get("body_type") ?? ""
  const transmission = sp.get("transmission") ?? ""
  const price_max = sp.get("price_max") ?? ""
  const year_min = sp.get("year_min") ?? ""
  const sort = sp.get("sort") ?? "newest"

  const updateFilter = (key: string, value: string) => {
    if (value) sp.set(key, value); else sp.delete(key)
    setSp(sp, { replace: true })
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await dypai.api.get("list-vehicles-public", {
        params: {
          search: search || null,
          condition: condition || null,
          make: make || null,
          fuel_type: fuel_type || null,
          body_type: body_type || null,
          transmission: transmission || null,
          price_max_cents: price_max ? Number(price_max) * 100 : null,
          year_min: year_min ? Number(year_min) : null,
          sort, limit: 120,
        },
      })
      const row = Array.isArray(data) ? data[0] : data
      setItems(row?.vehicles ?? [])
      setFacets(row?.facets ?? null)
    } finally { setLoading(false) }
  }, [search, condition, make, fuel_type, body_type, transmission, price_max, year_min, sort])

  useEffect(() => { load() }, [load])

  const clearFilters = () => { setSp({}, { replace: true }) }
  const hasFilters = !!(condition || make || fuel_type || body_type || transmission || price_max || year_min || search)

  const FiltersPanel = (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Buscar</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => updateFilter("search", e.target.value)} placeholder="Marca, modelo…" className="pl-9" />
        </div>
      </div>
      <FilterSelect label="Estado" value={condition} onChange={(v) => updateFilter("condition", v)} options={[
        { value: "new", label: "Nuevo" },
        { value: "km0", label: "Km 0" },
        { value: "used", label: "Ocasión" },
        { value: "classic", label: "Clásico" },
      ]} />
      <FilterSelect label="Marca" value={make} onChange={(v) => updateFilter("make", v)}
        options={(facets?.makes ?? []).map((m) => ({ value: m, label: m }))} />
      <FilterSelect label="Combustible" value={fuel_type} onChange={(v) => updateFilter("fuel_type", v)}
        options={Object.entries(FUEL_LABELS).map(([v, l]) => ({ value: v, label: l }))} />
      <FilterSelect label="Carrocería" value={body_type} onChange={(v) => updateFilter("body_type", v)}
        options={Object.entries(BODY_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))} />
      <FilterSelect label="Cambio" value={transmission} onChange={(v) => updateFilter("transmission", v)} options={[
        { value: "manual", label: "Manual" },
        { value: "automatic", label: "Automático" },
      ]} />
      <div className="space-y-1.5">
        <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Precio máximo (€)</label>
        <Input type="number" value={price_max} onChange={(e) => updateFilter("price_max", e.target.value)} placeholder="40 000" />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Año desde</label>
        <Input type="number" value={year_min} onChange={(e) => updateFilter("year_min", e.target.value)} placeholder="2018" />
      </div>
      {hasFilters && (
        <Button variant="outline" onClick={clearFilters} className="w-full gap-2 border-foreground/30">
          <X className="h-3.5 w-3.5" />Limpiar filtros
        </Button>
      )}
    </div>
  )

  return (
    <div className="bg-background">
      <div className="bg-foreground text-background py-16">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <p className="editorial-eyebrow mb-2">Inventario</p>
          <h1 className="display-massive text-5xl lg:text-7xl">NUESTROS COCHES</h1>
          <p className="text-sm text-background/60 mt-3">{facets?.total_available ?? "—"} unidades disponibles · Garantía y kilómetros honestos.</p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10 grid lg:grid-cols-[280px_1fr] gap-8">
        <aside className="hidden lg:block">{FiltersPanel}</aside>

        {/* Mobile filter button */}
        <div className="lg:hidden flex items-center justify-between mb-2">
          <Button variant="outline" onClick={() => setMobileFilters(true)} className="gap-2">
            <SlidersHorizontal className="h-4 w-4" />Filtros{hasFilters && <span className="bg-accent text-accent-foreground text-[10px] px-1.5 rounded-full">•</span>}
          </Button>
          <select className={cn(selectClass, "w-auto")} value={sort} onChange={(e) => updateFilter("sort", e.target.value)}>
            <option value="newest">Más recientes</option>
            <option value="price_asc">Precio ↑</option>
            <option value="price_desc">Precio ↓</option>
            <option value="km_asc">Menos km</option>
            <option value="year_desc">Año ↓</option>
          </select>
        </div>

        {mobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-foreground/40" onClick={() => setMobileFilters(false)} />
            <div className="absolute right-0 top-0 h-full w-[320px] bg-background border-l border-foreground/15 p-6 overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-xl">FILTROS</h3>
                <button onClick={() => setMobileFilters(false)} className="h-8 w-8 grid place-items-center"><X className="h-5 w-5" /></button>
              </div>
              {FiltersPanel}
            </div>
          </div>
        )}

        <section>
          <div className="hidden lg:flex items-center justify-between mb-5">
            <p className="text-sm text-muted-foreground">{items.length} resultado{items.length !== 1 ? "s" : ""}</p>
            <select className={cn(selectClass, "w-auto")} value={sort} onChange={(e) => updateFilter("sort", e.target.value)}>
              <option value="newest">Más recientes</option>
              <option value="price_asc">Precio ↑</option>
              <option value="price_desc">Precio ↓</option>
              <option value="km_asc">Menos km</option>
              <option value="year_desc">Año ↓</option>
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-foreground/20">
              <Car className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm font-bold uppercase">Sin resultados</p>
              <p className="text-xs text-muted-foreground mt-1">Ajusta los filtros para ver más vehículos.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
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
                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-display text-lg tracking-tight uppercase line-clamp-1">{v.make} {v.model}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1 mb-2">{v.variant}</p>
                    <div className="grid grid-cols-3 gap-2 text-[10px] uppercase tracking-wider text-muted-foreground">
                      <div className="flex items-center gap-1"><Calendar className="h-3 w-3" />{v.year}</div>
                      <div className="flex items-center gap-1"><Gauge className="h-3 w-3" />{formatKm(v.kilometers)}</div>
                      <div className="flex items-center gap-1"><Fuel className="h-3 w-3" />{FUEL_LABELS[v.fuel_type]}</div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-foreground/10 flex items-baseline justify-between">
                      <p className="price-tag">{formatPrice(v.price_cents)}</p>
                      {v.monthly_finance_cents && (
                        <p className="text-[10px] text-accent font-bold">{formatPrice(v.monthly_finance_cents)}/mes</p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">{label}</label>
      <select className={selectClass} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Todos</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}
