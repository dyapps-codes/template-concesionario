import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { dypai } from "@/lib/dypai"
import { toast } from "sonner"
import { useDealership, type DealershipSettings } from "@/lib/dealership-context"
import { cn } from "@/lib/utils"
import { Loader2, Save } from "lucide-react"

const selectClass = cn("flex h-10 w-full border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")

export function AdminSettings() {
  const { settings, refresh } = useDealership()
  const [form, setForm] = useState<DealershipSettings | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { setForm({ ...settings }) }, [settings])

  const save = async () => {
    if (!form) return
    setSaving(true)
    try {
      const { error } = await dypai.api.post("admin-save-settings", form)
      if (error) { toast.error(error.message ?? "Error"); return }
      toast.success("Guardado")
      refresh()
    } finally { setSaving(false) }
  }

  if (!form) return <div className="flex justify-center p-10"><Loader2 className="h-4 w-4 animate-spin" /></div>

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <Card>
        <CardHeader>
          <CardTitle className="font-display tracking-tight uppercase">Identidad</CardTitle>
          <CardDescription>Nombre, eslogan y textos públicos del concesionario.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Nombre</label><Input value={form.dealership_name} onChange={(e) => setForm({ ...form, dealership_name: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Marcas</label><Input value={form.brands} onChange={(e) => setForm({ ...form, brands: e.target.value })} placeholder="Multimarca, BMW, Audi…" /></div>
          </div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Eyebrow hero</label><Input value={form.hero_eyebrow} onChange={(e) => setForm({ ...form, hero_eyebrow: e.target.value })} /></div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Tagline</label>
            <textarea rows={2} className={cn(selectClass, "h-auto resize-none")} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Anuncio (barra superior)</label><Input value={form.announcement} onChange={(e) => setForm({ ...form, announcement: e.target.value })} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-display tracking-tight uppercase">Contacto y horario</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Dirección</label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Teléfono</label><Input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Email</label><Input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">WhatsApp</label><Input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} placeholder="+34 ..." /></div>
            <div className="space-y-1.5"><label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Moneda</label><Input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Horario</label>
            <textarea rows={3} className={cn(selectClass, "h-auto resize-none")} value={form.opening_hours} onChange={(e) => setForm({ ...form, opening_hours: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-display tracking-tight uppercase">Garantía</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-1.5 max-w-xs">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Garantía por defecto (meses)</label>
            <Input type="number" value={form.warranty_default_months} onChange={(e) => setForm({ ...form, warranty_default_months: Number(e.target.value) || 0 })} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={save} disabled={saving} className="bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" />Guardar</>}
        </Button>
      </div>
    </div>
  )
}
