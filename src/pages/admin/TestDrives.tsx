import { useEffect, useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { dypai } from "@/lib/dypai"
import { toast } from "sonner"
import {
  cn, formatDateTime, formatTime, TEST_DRIVE_STATUS_LABELS,
} from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  CalendarDays, ChevronLeft, ChevronRight, Loader2, Plus, Trash2,
} from "lucide-react"
import { format, addDays, startOfWeek } from "date-fns"
import { es } from "date-fns/locale"

interface TestDrive {
  id: string
  test_drive_number: string
  vehicle_id: string | null
  make: string | null
  model: string | null
  variant: string | null
  year: number | null
  stock_number: string | null
  customer_name: string
  customer_email: string
  customer_phone: string
  driver_license: string
  scheduled_at: string
  duration_minutes: number
  status: string
  notes: string
}

interface VehicleOption { id: string; make: string; model: string; year: number; stock_number: string }

const selectClass = cn("flex h-10 w-full border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")

export function AdminTestDrives() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [items, setItems] = useState<TestDrive[]>([])
  const [vehicles, setVehicles] = useState<VehicleOption[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<TestDrive> | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const from = new Date(weekStart).toISOString()
      const to = new Date(addDays(weekStart, 7)).toISOString()
      const { data } = await dypai.api.get("admin-list-test-drives", { params: { from, to } })
      const row = Array.isArray(data) ? data[0] : data
      setItems(row?.test_drives ?? [])
    } finally { setLoading(false) }
  }, [weekStart])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    dypai.api.get("admin-list-vehicles", { params: { status: "available" } }).then(({ data }) => {
      const row = Array.isArray(data) ? data[0] : data
      setVehicles((row?.vehicles ?? []).map((v: any) => ({ id: v.id, make: v.make, model: v.model, year: v.year, stock_number: v.stock_number })))
    }).catch(() => {})
  }, [])

  const openNew = () => setEditing({
    customer_name: "", customer_phone: "", customer_email: "", driver_license: "",
    scheduled_at: format(addDays(new Date(), 1), "yyyy-MM-dd'T'11:00"),
    duration_minutes: 30, status: "confirmed", notes: "",
  } as any)

  const openEdit = (td: TestDrive) => setEditing({
    ...td, scheduled_at: format(new Date(td.scheduled_at), "yyyy-MM-dd'T'HH:mm"),
  })

  const save = async () => {
    if (!editing?.vehicle_id || !editing.customer_name || !editing.customer_phone || !editing.scheduled_at) {
      toast.error("Vehículo, cliente, teléfono y fecha son obligatorios"); return
    }
    setSaving(true)
    try {
      const { error } = await dypai.api.post("admin-save-test-drive", {
        ...editing,
        scheduled_at: new Date(editing.scheduled_at!).toISOString(),
      })
      if (error) { toast.error(error.message ?? "Error"); return }
      toast.success(editing.id ? "Prueba actualizada" : "Prueba creada")
      setEditing(null); load()
    } finally { setSaving(false) }
  }

  const remove = async () => {
    if (!editing?.id || !confirm("¿Eliminar prueba?")) return
    const { error } = await dypai.api.delete("admin-delete-test-drive", { params: { id: editing.id } })
    if (error) { toast.error(error.message ?? "Error"); return }
    toast.success("Prueba eliminada")
    setEditing(null); load()
  }

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {format(weekStart, "d MMM", { locale: es })} — {format(addDays(weekStart, 6), "d MMM yyyy", { locale: es })}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setWeekStart((d) => addDays(d, -7))}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>Hoy</Button>
          <Button variant="outline" size="sm" onClick={() => setWeekStart((d) => addDays(d, 7))}><ChevronRight className="h-4 w-4" /></Button>
          <Button onClick={openNew} className="bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider gap-1"><Plus className="h-4 w-4" />Nueva</Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-10 flex justify-center"><Loader2 className="h-4 w-4 animate-spin" /></div>
        ) : items.length === 0 ? (
          <div className="p-16 text-center">
            <CalendarDays className="h-5 w-5 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm font-medium uppercase tracking-wider">Sin pruebas esta semana</p>
            <Button size="sm" onClick={openNew} className="mt-3"><Plus className="h-3 w-3 mr-1" />Crear prueba</Button>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {days.map((day) => {
              const dayItems = items.filter((td) => new Date(td.scheduled_at).toDateString() === day.toDateString())
              if (dayItems.length === 0) return null
              const isToday = day.toDateString() === new Date().toDateString()
              return (
                <li key={day.toISOString()}>
                  <div className={cn("px-5 py-2 bg-muted/50 border-b border-border flex justify-between text-xs uppercase tracking-[0.15em]", isToday && "bg-accent/10 text-accent")}>
                    <span className="font-bold">{format(day, "EEEE d MMM", { locale: es })}</span>
                    <span className="text-muted-foreground">{dayItems.length} prueba{dayItems.length !== 1 ? "s" : ""}</span>
                  </div>
                  <ul>
                    {dayItems.sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at)).map((td) => (
                      <li key={td.id} onClick={() => openEdit(td)} className="px-5 py-3 grid grid-cols-[80px_1fr_180px_120px] gap-3 items-center hover:bg-muted/30 cursor-pointer">
                        <span className="font-mono text-base num">{formatTime(td.scheduled_at)}</span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{td.customer_name} <span className="font-mono text-xs text-muted-foreground ml-2">{td.customer_phone}</span></p>
                          <p className="text-xs text-muted-foreground truncate">{td.make ? `${td.make} ${td.model}` : "Sin vehículo"} · {td.duration_minutes}min</p>
                        </div>
                        <Badge variant={td.status === "confirmed" ? "default" : td.status === "completed" ? "secondary" : "outline"} className="text-[10px] w-fit">{TEST_DRIVE_STATUS_LABELS[td.status]}</Badge>
                        <span className="text-xs text-muted-foreground font-mono text-right">{td.test_drive_number}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <Dialog open={editing != null} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display tracking-tight uppercase">{editing?.id ? "Editar prueba" : "Nueva prueba"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Vehículo</label>
                <select className={selectClass} value={editing.vehicle_id ?? ""} onChange={(e) => setEditing({ ...editing, vehicle_id: e.target.value })}>
                  <option value="">— Selecciona —</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.make} {v.model} {v.year} · {v.stock_number}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Cliente</label><Input value={editing.customer_name ?? ""} onChange={(e) => setEditing({ ...editing, customer_name: e.target.value })} /></div>
                <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Teléfono</label><Input value={editing.customer_phone ?? ""} onChange={(e) => setEditing({ ...editing, customer_phone: e.target.value })} /></div>
                <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Email</label><Input type="email" value={editing.customer_email ?? ""} onChange={(e) => setEditing({ ...editing, customer_email: e.target.value })} /></div>
                <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">DNI/Permiso</label><Input value={editing.driver_license ?? ""} onChange={(e) => setEditing({ ...editing, driver_license: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5 col-span-2"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Fecha y hora</label><Input type="datetime-local" value={editing.scheduled_at ?? ""} onChange={(e) => setEditing({ ...editing, scheduled_at: e.target.value })} /></div>
                <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Min</label><Input type="number" value={editing.duration_minutes ?? 30} onChange={(e) => setEditing({ ...editing, duration_minutes: Number(e.target.value) || 30 })} /></div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Estado</label>
                <select className={selectClass} value={editing.status ?? "confirmed"} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                  {Object.entries(TEST_DRIVE_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Notas</label>
                <textarea rows={3} className={cn(selectClass, "h-auto resize-none")} value={editing.notes ?? ""} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
              </div>
            </div>
          )}
          <DialogFooter className="flex !justify-between sm:!justify-between">
            {editing?.id ? <Button variant="destructive" onClick={remove}><Trash2 className="h-4 w-4 mr-1" />Eliminar</Button> : <div />}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
              <Button onClick={save} disabled={saving} className="bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar"}</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
