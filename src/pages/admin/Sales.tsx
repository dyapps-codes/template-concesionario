import { useEffect, useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn, formatPrice, formatDate } from "@/lib/utils"
import { Loader2, Receipt } from "lucide-react"
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, subDays } from "date-fns"

interface Sale {
  id: string
  sale_number: string
  sold_at: string
  delivered_at: string | null
  customer_name: string
  customer_phone: string
  sale_price_cents: number
  discount_cents: number
  trade_in_value_cents: number
  financed: boolean
  finance_company: string
  payment_method: string
  status: string
  vehicle_id: string | null
  make: string | null
  model: string | null
  variant: string | null
  year: number | null
  stock_number: string | null
  cover_image_url: string | null
}

type Preset = "month" | "7d" | "all"

export function AdminSales() {
  const [items, setItems] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [preset, setPreset] = useState<Preset>("month")

  const computeRange = (p: Preset) => {
    const now = new Date()
    if (p === "7d") return { from: startOfDay(subDays(now, 7)), to: endOfDay(now) }
    if (p === "month") return { from: startOfMonth(now), to: endOfMonth(now) }
    return { from: null, to: null }
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = computeRange(preset)
      const { data } = await dypai.api.get("admin-list-sales", {
        params: { from: r.from?.toISOString() ?? null, to: r.to?.toISOString() ?? null, limit: 500 },
      })
      const row = Array.isArray(data) ? data[0] : data
      setItems(row?.sales ?? [])
    } finally { setLoading(false) }
  }, [preset])

  useEffect(() => { load() }, [load])

  const total = items.filter((s) => s.status === "completed").reduce((sum, s) => sum + s.sale_price_cents, 0)

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex gap-1.5 bg-secondary p-1 rounded-sm">
          {[
            { key: "month" as const, label: "Mes" },
            { key: "7d" as const, label: "7 días" },
            { key: "all" as const, label: "Todo" },
          ].map((p) => (
            <Button key={p.key} size="sm" variant={preset === p.key ? "default" : "ghost"} onClick={() => setPreset(p.key)} className="h-8 text-xs font-bold uppercase tracking-wider">{p.label}</Button>
          ))}
        </div>
        <div className="text-sm">
          <span className="text-muted-foreground">Facturado: </span>
          <span className="font-mono num font-bold text-accent">{formatPrice(total)}</span>
          <span className="text-muted-foreground"> · {items.length} venta{items.length !== 1 ? "s" : ""}</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-10"><Loader2 className="h-4 w-4 animate-spin" /></div>
      ) : items.length === 0 ? (
        <Card className="p-16 text-center border-dashed">
          <Receipt className="h-5 w-5 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm font-medium uppercase tracking-wider">Sin ventas en este rango</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-[0.12em] text-muted-foreground">
              <tr>
                <th className="px-5 py-3 text-left">Venta</th>
                <th className="px-5 py-3 text-left">Fecha</th>
                <th className="px-5 py-3 text-left">Cliente</th>
                <th className="px-5 py-3 text-left">Vehículo</th>
                <th className="px-5 py-3 text-left">Pago</th>
                <th className="px-5 py-3 text-right">Precio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((s) => (
                <tr key={s.id} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono text-xs">{s.sale_number}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{formatDate(s.sold_at)}</td>
                  <td className="px-5 py-3"><p className="font-medium">{s.customer_name}</p><p className="text-xs text-muted-foreground font-mono">{s.customer_phone}</p></td>
                  <td className="px-5 py-3">
                    {s.vehicle_id ? (
                      <Link to={`/admin/vehiculos/${s.vehicle_id}`} className="hover:text-accent">
                        <p className="text-sm">{s.make} {s.model}</p>
                        <p className="text-xs text-muted-foreground font-mono">{s.stock_number}</p>
                      </Link>
                    ) : "—"}
                  </td>
                  <td className="px-5 py-3 text-xs">
                    {s.financed ? <span>Financiado{s.finance_company && ` · ${s.finance_company}`}</span> : <span className="capitalize">{s.payment_method}</span>}
                  </td>
                  <td className="px-5 py-3 text-right font-mono num font-bold">{formatPrice(s.sale_price_cents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
