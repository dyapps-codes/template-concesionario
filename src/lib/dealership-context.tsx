import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { dypai } from "./dypai"

export interface DealershipSettings {
  dealership_name: string
  tagline: string
  hero_eyebrow: string
  contact_email: string
  contact_phone: string
  whatsapp: string
  address: string
  opening_hours: string
  brands: string
  warranty_default_months: number
  announcement: string
  currency: string
  hero_image_url: string
}

const DEFAULTS: DealershipSettings = {
  dealership_name: "Garaje Atlas",
  tagline: "Coches con historia, garantía y kilómetros honestos.",
  hero_eyebrow: "CONCESIONARIO INDEPENDIENTE",
  contact_email: "contacto@garajeatlas.es",
  contact_phone: "+34 900 000 000",
  whatsapp: "",
  address: "Av. del Motor 47, 28045 Madrid",
  opening_hours: "Lun-Vie 10:00 – 14:00 · 16:00 – 20:00 · Sáb 10:00 – 14:00",
  brands: "Multimarca",
  warranty_default_months: 12,
  announcement: "Garantía 12 meses incluida en todos los vehículos.",
  currency: "EUR",
  hero_image_url: "",
}

const DealershipContext = createContext<{
  settings: DealershipSettings
  loading: boolean
  refresh: () => Promise<void>
}>({
  settings: DEFAULTS,
  loading: true,
  refresh: async () => {},
})

export function DealershipProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<DealershipSettings>(DEFAULTS)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const { data } = await dypai.api.get("get-dealership-settings")
      const row = Array.isArray(data) ? data[0] : data
      if (row && typeof row === "object") setSettings({ ...DEFAULTS, ...row })
    } catch {}
  }, [])

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [refresh])

  return <DealershipContext.Provider value={{ settings, loading, refresh }}>{children}</DealershipContext.Provider>
}

export const useDealership = () => useContext(DealershipContext)
