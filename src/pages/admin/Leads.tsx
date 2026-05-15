import { useEffect, useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import {
  cn, formatPrice, formatDateTime, LEAD_STATUS_LABELS, LEAD_TYPE_LABELS,
} from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, Loader2, Inbox, AlertCircle } from "lucide-react"

interface Lead {
  id: string
  lead_number: string
  type: string
  customer_name: string
  customer_email: string
  customer_phone: string
  message: string
  status: "new" | "contacted" | "qualified" | "negotiating" | "won" | "lost"
  priority: string
  source: string
  created_at: string
  vehicle_id: string | null
  make: string | null
  model: string | null
  variant: string | null
  year: number | null
  price_cents: number | null
}

const COLUMNS: { key: Lead["status"]; label: string; color: string }[] = [
  { key: "new", label: "Nuevos", color: "border-l-accent" },
  { key: "contacted", label: "Contactados", color: "border-l-blue-500" },
  { key: "qualified", label: "Cualificados", color: "border-l-purple-500" },
  { key: "negotiating", label: "Negociando", color: "border-l-warning" },
]

export function AdminLeads() {
  const [items, setItems] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const load = useCallback(async () => {
    try {
      const { data } = await dypai.api.get("admin-list-leads", { params: { active_only: true, search: search || null } })
      const row = Array.isArray(data) ? data[0] : data
      setItems(row?.leads ?? [])
    } finally { setLoading(false) }
  }, [search])

  useEffect(() => {
    const t = setTimeout(load, 200)
    return () => clearTimeout(t)
  }, [load])

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="h-5 w-5 animate-spin" /></div>

  const grouped: Record<string, Lead[]> = { new: [], contacted: [], qualified: [], negotiating: [] }
  items.forEach((l) => { if (grouped[l.status]) grouped[l.status].push(l) })

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar por nombre, teléfono…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider">{items.length} leads activos</p>
      </div>

      {items.length === 0 ? (
        <Card className="p-16 text-center border-dashed">
          <Inbox className="h-5 w-5 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm font-medium uppercase tracking-wider">Sin leads activos</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {COLUMNS.map((col) => (
            <div key={col.key} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display tracking-tight uppercase">{col.label}</h3>
                <Badge variant="secondary">{grouped[col.key]?.length ?? 0}</Badge>
              </div>
              <div className="space-y-2.5 min-h-[80px]">
                {grouped[col.key]?.length === 0 ? (
                  <div className="text-center py-6 text-xs text-muted-foreground border border-dashed border-foreground/15 rounded">Vacía</div>
                ) : (
                  grouped[col.key]?.map((l) => (
                    <Link key={l.id} to={`/admin/leads/${l.id}`} className={cn("block bg-card border border-foreground/10 border-l-4 p-3 hover-lift", col.color)}>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <Badge variant="outline" className="text-[9px]">{LEAD_TYPE_LABELS[l.type]}</Badge>
                        {l.priority === "urgent" && <AlertCircle className="h-3.5 w-3.5 text-destructive" />}
                        {l.priority === "high" && <AlertCircle className="h-3.5 w-3.5 text-warning" />}
                      </div>
                      <p className="font-medium text-sm truncate">{l.customer_name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{l.customer_phone}</p>
                      {l.make && (
                        <p className="text-xs text-foreground/70 mt-2 truncate">{l.make} {l.model}</p>
                      )}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-foreground/10 text-[10px] text-muted-foreground">
                        <span className="font-mono">{l.lead_number}</span>
                        <span>{formatDateTime(l.created_at)}</span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
