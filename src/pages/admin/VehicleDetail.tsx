import { useEffect, useState, useCallback } from "react"
import { Link, useParams, useNavigate } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import { toast } from "sonner"
import {
  cn, formatPrice, formatKm, FUEL_LABELS, TRANSMISSION_LABELS, BODY_TYPE_LABELS,
  CONDITION_LABELS, STATUS_LABELS, LEAD_STATUS_LABELS, TEST_DRIVE_STATUS_LABELS,
  formatDateTime,
} from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  ArrowLeft, Loader2, Save, Trash2, Plus, X, Inbox, CalendarDays, ExternalLink, Receipt,
} from "lucide-react"

interface Vehicle {
  id: string
  stock_number: string
  vin: string | null
  make: string
  model: string
  variant: string
  year: number
  kilometers: number
  fuel_type: string
  transmission: string
  body_type: string
  doors: number
  seats: number
  power_hp: number | null
  displacement_cc: number | null
  color_exterior: string
  color_interior: string
  condition: string
  price_cents: number
  previous_price_cents: number | null
  monthly_finance_cents: number | null
  status: string
  headline: string
  description: string
  features: string[]
  images: string[]
  cover_image_url: string
  warranty_months: number
  is_featured: boolean
  sort_order: number
  leads: Array<{ id: string; lead_number: string; type: string; customer_name: string; customer_phone: string; status: string; priority: string; created_at: string }>
  test_drives: Array<{ id: string; test_drive_number: string; customer_name: string; scheduled_at: string; status: string }>
}

const selectClass = cn("flex h-10 w-full border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")

export function AdminVehicleDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [v, setV] = useState<Vehicle | null>(null)
  const [form, setForm] = useState<Partial<Vehicle>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saleDialog, setSaleDialog] = useState(false)

  const load = useCallback(async () => {
    if (!id) return
    try {
      const { data } = await dypai.api.get("admin-get-vehicle", { params: { id } })
      const row = Array.isArray(data) ? data[0] : data
      setV(row ?? null)
      if (row) setForm(row)
    } finally { setLoading(false) }
  }, [id])

  useEffect(() => { load() }, [load])

  const save = async () => {
    setSaving(true)
    try {
      const { error } = await dypai.api.post("admin-save-vehicle", { ...form, id })
      if (error) { toast.error(error.message ?? "Error"); return }
      toast.success("Guardado")
      load()
    } finally { setSaving(false) }
  }

  const remove = async () => {
    if (!v || !confirm("¿Eliminar vehículo? Se perderán leads y pruebas asociados.")) return
    const { error } = await dypai.api.delete("admin-delete-vehicle", { params: { id: v.id } })
    if (error) { toast.error(error.message ?? "Error"); return }
    toast.success("Eliminado")
    navigate("/admin/vehiculos")
  }

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="h-5 w-5 animate-spin" /></div>
  if (!v || !form) return <div className="text-center py-20"><h2 className="font-display text-2xl uppercase">No encontrado</h2></div>

  const addFeature = () => setForm((f) => ({ ...f, features: [...(f.features ?? []), ""] }))
  const updateFeature = (i: number, val: string) => setForm((f) => ({ ...f, features: (f.features ?? []).map((x, idx) => idx === i ? val : x) }))
  const removeFeature = (i: number) => setForm((f) => ({ ...f, features: (f.features ?? []).filter((_, idx) => idx !== i) }))

  const addImage = () => setForm((f) => ({ ...f, images: [...(f.images ?? []), ""] }))
  const updateImage = (i: number, val: string) => setForm((f) => ({ ...f, images: (f.images ?? []).map((x, idx) => idx === i ? val : x) }))
  const removeImage = (i: number) => setForm((f) => ({ ...f, images: (f.images ?? []).filter((_, idx) => idx !== i) }))

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Link to="/admin/vehiculos" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" />Inventario
        </Link>
        <div className="flex items-center gap-2 flex-wrap">
          <a href={`/coche/${v.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs uppercase tracking-wider hover:text-accent">
            Ver en web <ExternalLink className="h-3 w-3" />
          </a>
          {v.status !== "sold" && (
            <Button onClick={() => setSaleDialog(true)} variant="outline" className="border-success/40 text-success hover:bg-success/10 font-bold uppercase tracking-wider gap-1">
              <Receipt className="h-3.5 w-3.5" />Registrar venta
            </Button>
          )}
        </div>
      </div>

      <div>
        <p className="font-mono text-sm text-muted-foreground">{v.stock_number}</p>
        <h2 className="font-display text-4xl tracking-tight uppercase">{v.make} {v.model}</h2>
        <p className="text-base text-muted-foreground">{v.variant}</p>
      </div>

      {/* Status row */}
      <Card className="p-5">
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Estado</label>
            <select className={selectClass} value={form.status ?? ""} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {Object.entries(STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Condición</label>
            <select className={selectClass} value={form.condition ?? ""} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
              {Object.entries(CONDITION_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm pt-7">
            <input type="checkbox" checked={form.is_featured ?? false} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
            Destacado en home
          </label>
        </div>
      </Card>

      {/* Identity */}
      <Card className="p-5 space-y-3">
        <p className="editorial-eyebrow">Identidad</p>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Marca</label><Input value={form.make ?? ""} onChange={(e) => setForm({ ...form, make: e.target.value })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Modelo</label><Input value={form.model ?? ""} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Variante</label><Input value={form.variant ?? ""} onChange={(e) => setForm({ ...form, variant: e.target.value })} /></div>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Año</label><Input type="number" value={form.year ?? ""} onChange={(e) => setForm({ ...form, year: Number(e.target.value) || 0 })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Km</label><Input type="number" value={form.kilometers ?? 0} onChange={(e) => setForm({ ...form, kilometers: Number(e.target.value) || 0 })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">CV</label><Input type="number" value={form.power_hp ?? ""} onChange={(e) => setForm({ ...form, power_hp: Number(e.target.value) || null })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">VIN</label><Input value={form.vin ?? ""} onChange={(e) => setForm({ ...form, vin: e.target.value })} className="font-mono" /></div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Combustible</label>
            <select className={selectClass} value={form.fuel_type ?? ""} onChange={(e) => setForm({ ...form, fuel_type: e.target.value })}>
              {Object.entries(FUEL_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Cambio</label>
            <select className={selectClass} value={form.transmission ?? ""} onChange={(e) => setForm({ ...form, transmission: e.target.value })}>
              {Object.entries(TRANSMISSION_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Carrocería</label>
            <select className={selectClass} value={form.body_type ?? ""} onChange={(e) => setForm({ ...form, body_type: e.target.value })}>
              {Object.entries(BODY_TYPE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-3">
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Puertas</label><Input type="number" value={form.doors ?? 5} onChange={(e) => setForm({ ...form, doors: Number(e.target.value) || 5 })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Plazas</label><Input type="number" value={form.seats ?? 5} onChange={(e) => setForm({ ...form, seats: Number(e.target.value) || 5 })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Color ext.</label><Input value={form.color_exterior ?? ""} onChange={(e) => setForm({ ...form, color_exterior: e.target.value })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Color int.</label><Input value={form.color_interior ?? ""} onChange={(e) => setForm({ ...form, color_interior: e.target.value })} /></div>
        </div>
      </Card>

      {/* Pricing */}
      <Card className="p-5 space-y-3">
        <p className="editorial-eyebrow">Precio</p>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Precio venta (€)</label><Input type="number" value={(form.price_cents ?? 0) / 100} onChange={(e) => setForm({ ...form, price_cents: Math.round((Number(e.target.value) || 0) * 100) })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Precio anterior (€)</label><Input type="number" value={(form.previous_price_cents ?? 0) / 100} onChange={(e) => setForm({ ...form, previous_price_cents: Math.round((Number(e.target.value) || 0) * 100) || null })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Cuota desde (€/mes)</label><Input type="number" value={(form.monthly_finance_cents ?? 0) / 100} onChange={(e) => setForm({ ...form, monthly_finance_cents: Math.round((Number(e.target.value) || 0) * 100) || null })} /></div>
        </div>
      </Card>

      {/* Content */}
      <Card className="p-5 space-y-3">
        <p className="editorial-eyebrow">Contenido público</p>
        <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Headline</label><Input value={form.headline ?? ""} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="Frase corta destacada" /></div>
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Descripción</label>
          <textarea rows={5} className={cn(selectClass, "h-auto resize-none")} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Foto portada (URL)</label><Input value={form.cover_image_url ?? ""} onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })} placeholder="https://..." /></div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Galería</label>
            <button onClick={addImage} className="text-xs text-accent flex items-center gap-1"><Plus className="h-3 w-3" />Añadir</button>
          </div>
          {(form.images ?? []).map((img, i) => (
            <div key={i} className="flex gap-2">
              <Input value={img} onChange={(e) => updateImage(i, e.target.value)} placeholder="https://..." />
              <button onClick={() => removeImage(i)} className="h-10 w-10 grid place-items-center text-muted-foreground hover:text-destructive"><X className="h-4 w-4" /></button>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Equipamiento</label>
            <button onClick={addFeature} className="text-xs text-accent flex items-center gap-1"><Plus className="h-3 w-3" />Añadir</button>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {(form.features ?? []).map((f, i) => (
              <div key={i} className="flex gap-2">
                <Input value={f} onChange={(e) => updateFeature(i, e.target.value)} />
                <button onClick={() => removeFeature(i)} className="h-10 w-10 grid place-items-center text-muted-foreground hover:text-destructive"><X className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Related */}
      <div className="grid lg:grid-cols-2 gap-5">
        <Card className="p-5">
          <h3 className="font-display tracking-tight uppercase flex items-center gap-2 mb-3"><Inbox className="h-4 w-4" />Leads ({v.leads.length})</h3>
          {v.leads.length === 0 ? <p className="text-sm text-muted-foreground">Sin leads.</p> : (
            <ul className="divide-y divide-border">
              {v.leads.map((l) => (
                <li key={l.id}>
                  <Link to={`/admin/leads/${l.id}`} className="py-2 grid grid-cols-[1fr_100px] gap-3 items-center hover:bg-muted/30 -mx-2 px-2 rounded">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{l.customer_name}</p>
                      <p className="text-xs text-muted-foreground font-mono truncate">{l.lead_number} · {l.customer_phone}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px] w-fit">{LEAD_STATUS_LABELS[l.status]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5">
          <h3 className="font-display tracking-tight uppercase flex items-center gap-2 mb-3"><CalendarDays className="h-4 w-4" />Pruebas ({v.test_drives.length})</h3>
          {v.test_drives.length === 0 ? <p className="text-sm text-muted-foreground">Sin pruebas.</p> : (
            <ul className="divide-y divide-border">
              {v.test_drives.map((td) => (
                <li key={td.id} className="py-2 grid grid-cols-[1fr_120px] gap-3 items-center">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{td.customer_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{td.test_drive_number}</p>
                  </div>
                  <span className="text-[10px] text-right text-muted-foreground">{formatDateTime(td.scheduled_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="flex justify-between gap-2">
        <Button variant="destructive" onClick={remove} className="font-bold uppercase tracking-wider gap-1"><Trash2 className="h-4 w-4" />Eliminar</Button>
        <Button onClick={save} disabled={saving} className="bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" />Guardar cambios</>}
        </Button>
      </div>

      <SaleDialog open={saleDialog} onClose={() => setSaleDialog(false)} vehicle={v} onSold={() => { setSaleDialog(false); load() }} />
    </div>
  )
}

function SaleDialog({ open, onClose, vehicle, onSold }: { open: boolean; onClose: () => void; vehicle: Vehicle; onSold: () => void }) {
  const [form, setForm] = useState({
    customer_name: "", customer_email: "", customer_phone: "", customer_document_id: "",
    sale_price_cents: vehicle.price_cents, discount_cents: 0, trade_in_value_cents: 0,
    financed: false, finance_company: "", payment_method: "transfer", notes: "",
  })
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!form.customer_name || !form.customer_phone) { toast.error("Datos del cliente obligatorios"); return }
    setSaving(true)
    try {
      const { error } = await dypai.api.post("admin-record-sale", { ...form, vehicle_id: vehicle.id })
      if (error) { toast.error(error.message ?? "Error"); return }
      toast.success("Venta registrada · vehículo marcado como vendido")
      onSold()
    } finally { setSaving(false) }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display tracking-tight uppercase">Registrar venta</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground -mt-2 mb-2">{vehicle.make} {vehicle.model} · {vehicle.variant}</p>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Cliente</label><Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} autoFocus /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Teléfono</label><Input value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Email</label><Input type="email" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">DNI/NIF</label><Input value={form.customer_document_id} onChange={(e) => setForm({ ...form, customer_document_id: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Precio venta (€)</label><Input type="number" value={form.sale_price_cents / 100} onChange={(e) => setForm({ ...form, sale_price_cents: Math.round((Number(e.target.value) || 0) * 100) })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Descuento (€)</label><Input type="number" value={form.discount_cents / 100} onChange={(e) => setForm({ ...form, discount_cents: Math.round((Number(e.target.value) || 0) * 100) })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Coche entregado (€)</label><Input type="number" value={form.trade_in_value_cents / 100} onChange={(e) => setForm({ ...form, trade_in_value_cents: Math.round((Number(e.target.value) || 0) * 100) })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.financed} onChange={(e) => setForm({ ...form, financed: e.target.checked })} />
            Operación con financiación
          </label>
          {form.financed && (
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Entidad financiera</label><Input value={form.finance_company} onChange={(e) => setForm({ ...form, finance_company: e.target.value })} /></div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={submit} disabled={saving} className="bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Registrar venta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
