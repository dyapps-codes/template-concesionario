import { useEffect, useState, useCallback, useMemo } from "react"
import { Link, useParams } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import { useDealership } from "@/lib/dealership-context"
import { toast } from "sonner"
import {
  cn, formatPrice, formatKm, FUEL_LABELS, TRANSMISSION_LABELS, BODY_TYPE_LABELS,
  CONDITION_LABELS, STATUS_LABELS, formatDate,
} from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  ArrowLeft, Car, Calendar, Gauge, Fuel, Settings as SettingsIcon, Loader2, Check,
  Phone, MessageCircle, ShieldCheck, Sparkles, Calculator,
} from "lucide-react"
import { format, addDays } from "date-fns"

interface VehicleDetailData {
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
  similar: Array<{
    id: string
    make: string
    model: string
    variant: string
    year: number
    kilometers: number
    price_cents: number
    cover_image_url: string
    condition: string
    fuel_type: string
  }>
}

const selectClass = cn("flex h-10 w-full border border-foreground/20 bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")

export function VehicleDetail() {
  const { id } = useParams<{ id: string }>()
  const { settings } = useDealership()
  const [v, setV] = useState<VehicleDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [contactDialog, setContactDialog] = useState(false)
  const [tdDialog, setTdDialog] = useState(false)
  const [downPayment, setDownPayment] = useState("3000")
  const [termMonths, setTermMonths] = useState(72)

  const load = useCallback(async () => {
    if (!id) return
    try {
      const { data } = await dypai.api.get("get-vehicle-public", { params: { id } })
      const row = Array.isArray(data) ? data[0] : data
      setV(row ?? null)
    } finally { setLoading(false) }
  }, [id])

  useEffect(() => { load() }, [load])

  const monthlyEstimate = useMemo(() => {
    if (!v) return 0
    const down = (Number(downPayment) || 0) * 100
    const financed = Math.max(v.price_cents - down, 0)
    // Simple sim: 7% TAE
    const rate = 0.07 / 12
    const m = financed * (rate * Math.pow(1 + rate, termMonths)) / (Math.pow(1 + rate, termMonths) - 1)
    return Math.round(m)
  }, [v, downPayment, termMonths])

  if (loading) {
    return <div className="flex justify-center py-32"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }
  if (!v) {
    return (
      <div className="max-w-[1200px] mx-auto py-32 px-6 text-center">
        <h2 className="display-massive text-4xl">VEHÍCULO NO ENCONTRADO</h2>
        <Link to="/inventario" className="btn-accent mt-6 inline-flex">Ver inventario</Link>
      </div>
    )
  }

  const images = v.images.length > 0 ? v.images : [v.cover_image_url].filter(Boolean)
  const isAvailable = v.status === "available"

  return (
    <div className="bg-background">
      {/* Breadcrumb */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-4">
        <Link to="/inventario" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3 w-3" />Inventario
        </Link>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-16 grid lg:grid-cols-[1fr_400px] gap-10">
        {/* Gallery + info */}
        <div>
          <div className="aspect-[16/10] bg-secondary mb-3 relative overflow-hidden">
            {images[activeImage] ? (
              <img src={images[activeImage]} alt={`${v.make} ${v.model}`} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full grid place-items-center"><Car className="h-20 w-20 text-muted-foreground" /></div>
            )}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="bg-foreground text-background text-[10px] uppercase tracking-wider font-bold px-3 py-1.5">{CONDITION_LABELS[v.condition]}</span>
              {!isAvailable && <span className="bg-warning text-warning-foreground text-[10px] uppercase tracking-wider font-bold px-3 py-1.5">{STATUS_LABELS[v.status]}</span>}
            </div>
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2 mb-8">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)}
                        className={cn("aspect-[4/3] border-2 overflow-hidden", i === activeImage ? "border-accent" : "border-transparent")}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2 mb-8">
            <p className="font-mono text-xs text-muted-foreground">{v.stock_number}</p>
            <h1 className="display-massive text-4xl lg:text-6xl">{v.make.toUpperCase()} {v.model.toUpperCase()}</h1>
            <p className="text-lg text-muted-foreground">{v.variant}</p>
            {v.headline && <p className="text-base text-foreground/85 max-w-2xl pt-2">{v.headline}</p>}
          </div>

          {/* Key specs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-y border-foreground/10 mb-8">
            <Spec icon={Calendar} label="Año" value={String(v.year)} />
            <Spec icon={Gauge} label="Kilómetros" value={formatKm(v.kilometers)} />
            <Spec icon={Fuel} label="Combustible" value={FUEL_LABELS[v.fuel_type]} />
            <Spec icon={SettingsIcon} label="Cambio" value={TRANSMISSION_LABELS[v.transmission]} />
          </div>

          {/* Description */}
          {v.description && (
            <section className="mb-10">
              <p className="editorial-eyebrow mb-3">Descripción</p>
              <p className="text-base leading-relaxed text-foreground/85 whitespace-pre-line">{v.description}</p>
            </section>
          )}

          {/* Spec sheet */}
          <section className="mb-10">
            <p className="editorial-eyebrow mb-4">Ficha técnica</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3 text-sm">
              {[
                ["Carrocería", BODY_TYPE_LABELS[v.body_type]],
                ["Puertas", String(v.doors)],
                ["Plazas", String(v.seats)],
                ["Potencia", v.power_hp ? `${v.power_hp} CV` : "—"],
                ["Cilindrada", v.displacement_cc ? `${v.displacement_cc} cc` : "—"],
                ["Color exterior", v.color_exterior || "—"],
                ["Color interior", v.color_interior || "—"],
                ["Garantía", `${v.warranty_months} meses`],
              ].map(([k, val]) => (
                <div key={k} className="flex justify-between border-b border-foreground/10 pb-2">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium">{val}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Features */}
          {v.features.length > 0 && (
            <section className="mb-10">
              <p className="editorial-eyebrow mb-4">Equipamiento</p>
              <div className="grid sm:grid-cols-2 gap-y-2.5 text-sm">
                {v.features.map((f) => (
                  <div key={f} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-accent shrink-0" strokeWidth={2.5} />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Finance simulator */}
          <section className="mb-10 bg-foreground text-background p-6 lg:p-8">
            <div className="flex items-center gap-2 mb-5">
              <Calculator className="h-5 w-5 text-accent" />
              <p className="editorial-eyebrow !text-accent">Simulador rápido</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mb-5">
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-background/60 font-bold">Entrada (€)</label>
                <Input type="number" value={downPayment} onChange={(e) => setDownPayment(e.target.value)} className="bg-background/10 border-background/20 text-background" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-background/60 font-bold">Plazo</label>
                <select className={cn(selectClass, "bg-background/10 border-background/20 text-background")} value={termMonths} onChange={(e) => setTermMonths(Number(e.target.value))}>
                  <option value={36}>36 meses</option>
                  <option value={48}>48 meses</option>
                  <option value={60}>60 meses</option>
                  <option value={72}>72 meses</option>
                  <option value={84}>84 meses</option>
                </select>
              </div>
            </div>
            <div className="border-t border-background/15 pt-5 flex items-baseline justify-between">
              <span className="text-sm text-background/60">Cuota estimada</span>
              <span className="font-display text-4xl text-accent num">{formatPrice(monthlyEstimate)}<span className="text-sm text-background/60 ml-2">/ mes</span></span>
            </div>
            <p className="text-[10px] text-background/40 mt-3 leading-relaxed">
              Cálculo orientativo al 7% TAE. La cuota real depende de las condiciones de la entidad financiera y el perfil del cliente.
            </p>
          </section>

          {/* Similar */}
          {v.similar.length > 0 && (
            <section>
              <p className="editorial-eyebrow mb-4">Similares</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {v.similar.map((s) => (
                  <Link key={s.id} to={`/coche/${s.id}`} className="vehicle-card flex">
                    <div className="w-32 h-24 bg-secondary shrink-0">
                      {s.cover_image_url && <img src={s.cover_image_url} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="p-3 flex-1 min-w-0">
                      <p className="font-display text-base uppercase tracking-tight truncate">{s.make} {s.model}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{s.variant}</p>
                      <p className="text-[10px] text-muted-foreground">{s.year} · {formatKm(s.kilometers)} · {FUEL_LABELS[s.fuel_type]}</p>
                      <p className="font-bold mt-1 num">{formatPrice(s.price_cents)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sticky aside */}
        <aside className="lg:sticky lg:top-28 self-start">
          <Card className="p-6">
            {v.previous_price_cents && v.previous_price_cents > v.price_cents && (
              <p className="text-sm text-muted-foreground line-through num mb-1">{formatPrice(v.previous_price_cents)}</p>
            )}
            <p className="font-display text-5xl font-bold tracking-tight num">{formatPrice(v.price_cents)}</p>
            {v.monthly_finance_cents && (
              <p className="text-sm text-accent font-bold mt-1">desde {formatPrice(v.monthly_finance_cents)}/mes</p>
            )}
            <Badge variant={isAvailable ? "default" : "secondary"} className="mt-3">{STATUS_LABELS[v.status]}</Badge>

            <div className="mt-5 space-y-2">
              <Button onClick={() => setContactDialog(true)} className="w-full h-11 bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider gap-2" disabled={!isAvailable}>
                Me interesa
              </Button>
              <Button onClick={() => setTdDialog(true)} variant="outline" className="w-full h-11 border-foreground/30 font-bold uppercase tracking-wider gap-2" disabled={!isAvailable}>
                <Car className="h-4 w-4" />Pedir prueba
              </Button>
              <a href={`tel:${settings.contact_phone}`} className="block">
                <Button variant="ghost" className="w-full h-11 font-bold uppercase tracking-wider gap-2">
                  <Phone className="h-4 w-4" />Llamar
                </Button>
              </a>
              {settings.whatsapp && (
                <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=Me interesa el ${v.make} ${v.model} (${v.stock_number})`} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" className="w-full h-11 font-bold uppercase tracking-wider gap-2 text-success">
                    <MessageCircle className="h-4 w-4" />WhatsApp
                  </Button>
                </a>
              )}
            </div>

            <ul className="mt-6 pt-6 border-t border-foreground/10 space-y-2.5 text-xs text-muted-foreground">
              <li className="flex items-start gap-2"><ShieldCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" /><span>Garantía {v.warranty_months} meses incluida</span></li>
              <li className="flex items-start gap-2"><Sparkles className="h-4 w-4 text-accent shrink-0 mt-0.5" /><span>Vehículo revisado y entregado en perfecto estado</span></li>
              <li className="flex items-start gap-2"><Calculator className="h-4 w-4 text-accent shrink-0 mt-0.5" /><span>Aceptamos tu coche como entrada · Financiación a medida</span></li>
            </ul>
          </Card>
        </aside>
      </div>

      <ContactDialog open={contactDialog} onClose={() => setContactDialog(false)} vehicle={v} />
      <TestDriveDialog open={tdDialog} onClose={() => setTdDialog(false)} vehicle={v} />
    </div>
  )
}

function Spec({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div>
      <Icon className="h-5 w-5 text-accent mb-2" strokeWidth={1.5} />
      <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-bold">{label}</p>
      <p className="font-display text-xl tracking-tight">{value}</p>
    </div>
  )
}

function ContactDialog({ open, onClose, vehicle }: { open: boolean; onClose: () => void; vehicle: VehicleDetailData }) {
  const [form, setForm] = useState({ customer_name: "", customer_email: "", customer_phone: "", message: "" })
  const [submitting, setSubmitting] = useState(false)
  const submit = async () => {
    if (!form.customer_name || !form.customer_phone) { toast.error("Nombre y teléfono requeridos"); return }
    setSubmitting(true)
    try {
      const { data, error } = await dypai.api.post("submit-lead", { ...form, vehicle_id: vehicle.id, type: "inquiry" })
      if (error) { toast.error(error.message ?? "Error"); return }
      const row = Array.isArray(data) ? data[0] : data
      toast.success(`Gracias, te contactaremos pronto.`, { description: `Referencia ${row?.lead_number}` })
      onClose()
      setForm({ customer_name: "", customer_email: "", customer_phone: "", message: "" })
    } finally { setSubmitting(false) }
  }
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display tracking-tight uppercase">Me interesa este coche</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground -mt-2 mb-2">{vehicle.make} {vehicle.model} · {vehicle.variant}</p>
        <div className="space-y-3">
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Nombre</label><Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} autoFocus /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Teléfono</label><Input type="tel" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Email</label><Input type="email" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} /></div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Mensaje (opcional)</label>
            <textarea rows={3} className="flex w-full border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="¿Cuál es la mejor hora para llamarte?" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={submit} disabled={submitting} className="bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function TestDriveDialog({ open, onClose, vehicle }: { open: boolean; onClose: () => void; vehicle: VehicleDetailData }) {
  const [form, setForm] = useState({
    customer_name: "", customer_email: "", customer_phone: "", driver_license: "",
    scheduled_at: format(addDays(new Date(), 2), "yyyy-MM-dd'T'11:00"),
    notes: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const submit = async () => {
    if (!form.customer_name || !form.customer_phone || !form.scheduled_at) { toast.error("Faltan datos"); return }
    setSubmitting(true)
    try {
      const { data, error } = await dypai.api.post("submit-test-drive", {
        ...form,
        vehicle_id: vehicle.id,
        scheduled_at: new Date(form.scheduled_at).toISOString(),
      })
      if (error) { toast.error(error.message ?? "Error"); return }
      const row = Array.isArray(data) ? data[0] : data
      toast.success("Prueba solicitada", { description: `Te confirmamos en breve · Ref ${row?.test_drive_number}` })
      onClose()
    } finally { setSubmitting(false) }
  }
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display tracking-tight uppercase">Pedir prueba de conducción</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground -mt-2 mb-2">{vehicle.make} {vehicle.model} · {vehicle.variant}</p>
        <div className="space-y-3">
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Nombre</label><Input value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} autoFocus /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Teléfono</label><Input type="tel" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Email</label><Input type="email" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} /></div>
          </div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Cuándo (fecha y hora)</label><Input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} /></div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">DNI/Permiso (opcional)</label><Input value={form.driver_license} onChange={(e) => setForm({ ...form, driver_license: e.target.value })} placeholder="12345678X" /></div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={submit} disabled={submitting} className="bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
