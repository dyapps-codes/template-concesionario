import { useEffect, useState, useCallback } from "react"
import { Link, useNavigate } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import { toast } from "sonner"
import { cn, formatPrice, formatKm, CONDITION_LABELS, STATUS_LABELS, FUEL_LABELS } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Car, Loader2, Star } from "lucide-react"

interface Vehicle {
  id: string
  stock_number: string
  make: string
  model: string
  variant: string
  year: number
  kilometers: number
  fuel_type: string
  condition: string
  price_cents: number
  status: string
  cover_image_url: string
  is_featured: boolean
  active_leads: number
}

const selectClass = cn("flex h-10 border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")

export function AdminVehicles() {
  const navigate = useNavigate()
  const [items, setItems] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [creating, setCreating] = useState(false)

  const load = useCallback(async () => {
    try {
      const { data } = await dypai.api.get("admin-list-vehicles", { params: { search: search || null, status: statusFilter || null } })
      const row = Array.isArray(data) ? data[0] : data
      setItems(row?.vehicles ?? [])
    } finally { setLoading(false) }
  }, [search, statusFilter])

  useEffect(() => {
    const t = setTimeout(load, 200)
    return () => clearTimeout(t)
  }, [load])

  const createNew = async () => {
    setCreating(true)
    try {
      const { data, error } = await dypai.api.post("admin-save-vehicle", {
        make: "Nueva marca", model: "Nuevo modelo", year: new Date().getFullYear(), price_cents: 0, status: "coming_soon",
      })
      if (error) { toast.error(error.message ?? "Error"); return }
      const row = Array.isArray(data) ? data[0] : data
      if (row?.id) navigate(`/admin/vehiculos/${row.id}`)
    } finally { setCreating(false) }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 max-w-2xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Marca, modelo, stock…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <select className={cn(selectClass, "w-44")} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Todos los estados</option>
            <option value="available">Disponibles</option>
            <option value="reserved">Reservados</option>
            <option value="sold">Vendidos</option>
            <option value="coming_soon">Próximamente</option>
            <option value="withdrawn">Retirados</option>
          </select>
        </div>
        <Button onClick={createNew} disabled={creating} className="bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider gap-1">
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4" />Nuevo</>}
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center p-10"><Loader2 className="h-4 w-4 animate-spin" /></div>
      ) : items.length === 0 ? (
        <Card className="p-16 text-center border-dashed">
          <Car className="h-5 w-5 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm font-medium uppercase tracking-wider">Sin vehículos</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((v) => (
            <Link key={v.id} to={`/admin/vehiculos/${v.id}`} className="vehicle-card flex flex-col">
              <div className="aspect-[16/10] bg-secondary relative overflow-hidden">
                {v.cover_image_url ? (
                  <img src={v.cover_image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full grid place-items-center"><Car className="h-10 w-10 text-muted-foreground" /></div>
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="bg-foreground text-background text-[9px] uppercase tracking-wider font-bold px-2 py-1">{CONDITION_LABELS[v.condition]}</span>
                  {v.is_featured && <span className="bg-accent text-accent-foreground text-[9px] uppercase tracking-wider font-bold px-2 py-1 flex items-center gap-1"><Star className="h-2.5 w-2.5" />Destacado</span>}
                </div>
                <Badge variant={v.status === "available" ? "default" : v.status === "sold" ? "secondary" : "outline"} className="absolute top-3 right-3 text-[10px]">{STATUS_LABELS[v.status]}</Badge>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <p className="text-[10px] text-muted-foreground font-mono mb-0.5">{v.stock_number}</p>
                <h3 className="font-display text-lg tracking-tight uppercase line-clamp-1">{v.make} {v.model}</h3>
                <p className="text-xs text-muted-foreground line-clamp-1">{v.variant}</p>
                <div className="mt-3 pt-3 border-t border-foreground/10 flex items-baseline justify-between">
                  <p className="text-xs text-muted-foreground">{v.year} · {formatKm(v.kilometers)} · {FUEL_LABELS[v.fuel_type]}</p>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <p className="price-tag">{formatPrice(v.price_cents)}</p>
                  {v.active_leads > 0 && <span className="text-[10px] uppercase tracking-wider text-accent font-bold">{v.active_leads} lead{v.active_leads !== 1 ? "s" : ""}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
