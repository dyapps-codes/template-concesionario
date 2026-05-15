import { useEffect, useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  formatPrice, formatDateTime, LEAD_TYPE_LABELS, TEST_DRIVE_STATUS_LABELS,
} from "@/lib/utils"
import {
  Car, Inbox, CalendarDays, Receipt, Loader2, ArrowUpRight, AlertCircle,
} from "lucide-react"

interface Dashboard {
  available_count: number
  reserved_count: number
  pending_leads: number
  new_leads: number
  today_test_drives: number
  month_sales_count: number
  month_revenue_cents: number
  recent_leads: Array<{ id: string; lead_number: string; customer_name: string; customer_phone: string; type: string; created_at: string; make: string; model: string; year: number }>
  upcoming_test_drives: Array<{ id: string; test_drive_number: string; customer_name: string; customer_phone: string; scheduled_at: string; status: string; make: string; model: string }>
}

export function AdminDashboard() {
  const [stats, setStats] = useState<Dashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    try {
      const { data } = await dypai.api.get("admin-dashboard")
      const row = Array.isArray(data) ? data[0] : data
      setStats(row ?? null)
    } finally { setLoading(false) }
  }, [])
  useEffect(() => {
    load()
    const t = setInterval(load, 20000)
    return () => clearInterval(t)
  }, [load])

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="h-5 w-5 animate-spin" /></div>
  if (!stats) return null

  return (
    <div className="space-y-6 animate-fade-in">
      <p className="text-sm text-muted-foreground">Datos en tiempo real · refresca cada 20 segundos.</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Car} label="Disponibles" value={stats.available_count.toString()} sub={`${stats.reserved_count} reservados`} />
        <KpiCard icon={Inbox} label="Leads pendientes" value={stats.pending_leads.toString()} sub={`${stats.new_leads} nuevos`} highlight={stats.new_leads > 0} />
        <KpiCard icon={CalendarDays} label="Pruebas hoy" value={stats.today_test_drives.toString()} sub="Confirmadas + solicitadas" />
        <KpiCard icon={Receipt} label="Ventas del mes" value={stats.month_sales_count.toString()} sub={formatPrice(stats.month_revenue_cents)} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg tracking-tight uppercase">Leads recientes</h3>
            <Link to="/admin/leads" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">Ver todos <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          {stats.recent_leads.length === 0 ? (
            <div className="text-center py-10 text-sm text-muted-foreground">Sin leads pendientes.</div>
          ) : (
            <ul className="divide-y divide-border">
              {stats.recent_leads.map((l) => (
                <li key={l.id}>
                  <Link to={`/admin/leads/${l.id}`} className="py-2.5 grid grid-cols-[1fr_100px_90px] gap-3 items-center hover:bg-muted/30 -mx-2 px-2 rounded">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{l.customer_name} <span className="text-muted-foreground font-mono text-xs ml-1">{l.customer_phone}</span></p>
                      <p className="text-xs text-muted-foreground truncate">{l.make ? `${l.make} ${l.model}` : "—"}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px] w-fit">{LEAD_TYPE_LABELS[l.type]}</Badge>
                    <span className="text-xs font-mono text-muted-foreground text-right">{l.lead_number}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg tracking-tight uppercase">Próximas pruebas</h3>
            <Link to="/admin/pruebas" className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">Ver todas <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          {stats.upcoming_test_drives.length === 0 ? (
            <div className="text-center py-10 text-sm text-muted-foreground">Sin pruebas pendientes.</div>
          ) : (
            <ul className="divide-y divide-border">
              {stats.upcoming_test_drives.map((td) => (
                <li key={td.id} className="py-2.5 grid grid-cols-[1fr_120px_90px] gap-3 items-center">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{td.customer_name}</p>
                    <p className="text-xs text-muted-foreground truncate">{td.make ? `${td.make} ${td.model}` : "—"}</p>
                  </div>
                  <span className="text-xs text-muted-foreground font-mono">{formatDateTime(td.scheduled_at)}</span>
                  <Badge variant={td.status === "confirmed" ? "default" : "secondary"} className="text-[10px] w-fit">{TEST_DRIVE_STATUS_LABELS[td.status]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

function KpiCard({ icon: Icon, label, value, sub, highlight }: { icon: any; label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <div className={`bg-card border p-5 ${highlight ? "border-accent" : "border-border"}`}>
      <div className="flex items-start justify-between mb-3">
        <Icon className={`h-4 w-4 ${highlight ? "text-accent" : "text-muted-foreground"}`} />
        {highlight && <AlertCircle className="h-3 w-3 text-accent animate-pulse" />}
      </div>
      <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">{label}</p>
      <p className="font-display text-3xl tracking-tight mt-1 num">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5 truncate">{sub}</p>}
    </div>
  )
}
