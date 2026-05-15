import { useEffect, useState, useCallback } from "react"
import { Link, useParams, useNavigate } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import { toast } from "sonner"
import {
  cn, formatPrice, formatKm, formatDateTime, LEAD_STATUS_LABELS, LEAD_TYPE_LABELS,
} from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  ArrowLeft, Loader2, Save, Trash2, Phone, MessageCircle, Mail, Car as CarIcon,
} from "lucide-react"

interface Lead {
  id: string
  lead_number: string
  type: string
  customer_name: string
  customer_email: string
  customer_phone: string
  message: string
  trade_in_make: string
  trade_in_model: string
  trade_in_year: number | null
  trade_in_km: number | null
  status: string
  priority: string
  source: string
  assigned_to_email: string
  notes: string
  created_at: string
  contacted_at: string | null
  closed_at: string | null
  vehicle_id: string | null
  make: string | null
  model: string | null
  variant: string | null
  year: number | null
  kilometers: number | null
  price_cents: number | null
  cover_image_url: string | null
  stock_number: string | null
  vehicle_status: string | null
}

const selectClass = cn("flex h-10 w-full border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")

export function AdminLeadDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [lead, setLead] = useState<Lead | null>(null)
  const [form, setForm] = useState<Partial<Lead>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!id) return
    try {
      const { data } = await dypai.api.get("admin-get-lead", { params: { id } })
      const row = Array.isArray(data) ? data[0] : data
      setLead(row ?? null)
      if (row) setForm(row)
    } finally { setLoading(false) }
  }, [id])

  useEffect(() => { load() }, [load])

  const save = async () => {
    setSaving(true)
    try {
      const { error } = await dypai.api.post("admin-save-lead", { ...form, id })
      if (error) { toast.error(error.message ?? "Error"); return }
      toast.success("Guardado")
      load()
    } finally { setSaving(false) }
  }

  const remove = async () => {
    if (!lead || !confirm("¿Eliminar lead?")) return
    const { error } = await dypai.api.delete("admin-delete-lead", { params: { id: lead.id } })
    if (error) { toast.error(error.message ?? "Error"); return }
    toast.success("Eliminado")
    navigate("/admin/leads")
  }

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="h-5 w-5 animate-spin" /></div>
  if (!lead) return <div className="text-center py-20"><h2 className="font-display text-2xl uppercase">Lead no encontrado</h2></div>

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <Link to="/admin/leads" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3 w-3" />Todos los leads
      </Link>

      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <p className="font-mono text-sm text-muted-foreground">{lead.lead_number}</p>
          <h2 className="font-display text-3xl tracking-tight uppercase">{lead.customer_name}</h2>
          <p className="text-base text-muted-foreground">{LEAD_TYPE_LABELS[lead.type]} · creado {formatDateTime(lead.created_at)}</p>
        </div>
        <div className="flex gap-2">
          <a href={`tel:${lead.customer_phone}`}><Button variant="outline" className="font-bold uppercase tracking-wider gap-1"><Phone className="h-3.5 w-3.5" />Llamar</Button></a>
          {lead.customer_email && <a href={`mailto:${lead.customer_email}`}><Button variant="outline" className="font-bold uppercase tracking-wider gap-1"><Mail className="h-3.5 w-3.5" />Email</Button></a>}
          <a href={`https://wa.me/${lead.customer_phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer"><Button variant="outline" className="text-success border-success/40 font-bold uppercase tracking-wider gap-1"><MessageCircle className="h-3.5 w-3.5" />WhatsApp</Button></a>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-5">
        <div className="space-y-5">
          <Card className="p-5 space-y-3">
            <p className="editorial-eyebrow">Cliente</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Nombre</label><Input value={form.customer_name ?? ""} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></div>
              <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Teléfono</label><Input value={form.customer_phone ?? ""} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} /></div>
              <div className="space-y-1.5 col-span-2"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Email</label><Input type="email" value={form.customer_email ?? ""} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} /></div>
            </div>
            {lead.message && (
              <div className="bg-secondary border-l-2 border-accent p-3 text-sm">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Mensaje original</p>
                <p className="whitespace-pre-line">{lead.message}</p>
              </div>
            )}
          </Card>

          {(lead.trade_in_make || lead.trade_in_model) && (
            <Card className="p-5 space-y-2">
              <p className="editorial-eyebrow">Vehículo a tasar / entregar</p>
              <p className="font-display text-xl tracking-tight">{lead.trade_in_make} {lead.trade_in_model}</p>
              <p className="text-sm text-muted-foreground">
                {lead.trade_in_year ? `Año ${lead.trade_in_year}` : ""}
                {lead.trade_in_km != null ? ` · ${formatKm(lead.trade_in_km)}` : ""}
              </p>
            </Card>
          )}

          <Card className="p-5 space-y-3">
            <p className="editorial-eyebrow">Seguimiento</p>
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Notas internas</label>
              <textarea rows={5} className={cn(selectClass, "h-auto resize-none")} value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Llamada del 14 de mayo: cliente quería ver el coche en sábado…" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><p className="text-muted-foreground uppercase tracking-wider">Contactado</p><p className="font-mono">{lead.contacted_at ? formatDateTime(lead.contacted_at) : "—"}</p></div>
              <div><p className="text-muted-foreground uppercase tracking-wider">Cerrado</p><p className="font-mono">{lead.closed_at ? formatDateTime(lead.closed_at) : "—"}</p></div>
            </div>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card className="p-5 space-y-3">
            <p className="editorial-eyebrow">Pipeline</p>
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Estado</label>
              <select className={selectClass} value={form.status ?? ""} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {Object.entries(LEAD_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Prioridad</label>
              <select className={selectClass} value={form.priority ?? "normal"} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">Baja</option>
                <option value="normal">Normal</option>
                <option value="high">Alta</option>
                <option value="urgent">Urgente</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Asignado a</label>
              <Input type="email" value={form.assigned_to_email ?? ""} onChange={(e) => setForm({ ...form, assigned_to_email: e.target.value })} placeholder="vendedor@..." />
            </div>
            <Button onClick={save} disabled={saving} className="w-full bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" />Guardar</>}
            </Button>
          </Card>

          {lead.vehicle_id && (
            <Card className="p-0 overflow-hidden">
              {lead.cover_image_url && (
                <div className="aspect-[16/9] bg-secondary"><img src={lead.cover_image_url} alt="" className="w-full h-full object-cover" /></div>
              )}
              <div className="p-4">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold mb-1">Vehículo de interés</p>
                <p className="font-display tracking-tight uppercase">{lead.make} {lead.model}</p>
                <p className="text-xs text-muted-foreground">{lead.variant}</p>
                <p className="text-xs text-muted-foreground font-mono mt-1">{lead.stock_number}</p>
                {lead.price_cents != null && <p className="font-bold mt-2 num">{formatPrice(lead.price_cents)}</p>}
                <Link to={`/admin/vehiculos/${lead.vehicle_id}`} className="mt-3 inline-flex items-center gap-1 text-xs text-accent hover:underline font-bold uppercase tracking-wider">
                  <CarIcon className="h-3.5 w-3.5" />Ver ficha
                </Link>
              </div>
            </Card>
          )}

          <Button variant="destructive" onClick={remove} className="w-full font-bold uppercase tracking-wider gap-1"><Trash2 className="h-4 w-4" />Eliminar lead</Button>
        </aside>
      </div>
    </div>
  )
}
