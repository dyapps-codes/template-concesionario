import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatMoney(cents: number | null | undefined, currency = "EUR") {
  const value = (cents ?? 0) / 100
  return new Intl.NumberFormat("es-ES", { style: "currency", currency, maximumFractionDigits: 0 }).format(value)
}

export function formatPrice(cents: number | null | undefined, currency = "EUR") {
  return formatMoney(cents, currency)
}

export function formatKm(km: number | null | undefined) {
  if (km == null) return "—"
  return new Intl.NumberFormat("es-ES").format(km) + " km"
}

export function formatDate(d: string | Date | null | undefined) {
  if (!d) return "—"
  const date = typeof d === "string" ? new Date(d) : d
  return date.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" })
}

export function formatTime(d: string | Date | null | undefined) {
  if (!d) return "—"
  const date = typeof d === "string" ? new Date(d) : d
  return date.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })
}

export function formatDateTime(d: string | Date | null | undefined) {
  if (!d) return "—"
  return `${formatDate(d)} · ${formatTime(d)}`
}

export const FUEL_LABELS: Record<string, string> = {
  gasoline: "Gasolina",
  diesel: "Diésel",
  hybrid: "Híbrido",
  phev: "Híbrido enchufable",
  electric: "Eléctrico",
  lpg: "GLP",
  cng: "GNC",
  other: "Otro",
}

export const TRANSMISSION_LABELS: Record<string, string> = {
  manual: "Manual",
  automatic: "Automático",
  "semi-automatic": "Semi-automático",
}

export const BODY_TYPE_LABELS: Record<string, string> = {
  sedan: "Berlina",
  hatchback: "Compacto",
  suv: "SUV",
  coupe: "Coupé",
  convertible: "Cabrio",
  wagon: "Familiar",
  van: "Furgoneta",
  pickup: "Pickup",
  minivan: "Monovolumen",
  other: "Otro",
}

export const CONDITION_LABELS: Record<string, string> = {
  new: "Nuevo",
  km0: "Km 0",
  demo: "Gerencia",
  used: "Ocasión",
  classic: "Clásico",
}

export const STATUS_LABELS: Record<string, string> = {
  available: "Disponible",
  reserved: "Reservado",
  sold: "Vendido",
  coming_soon: "Próximamente",
  withdrawn: "Retirado",
}

export const LEAD_STATUS_LABELS: Record<string, string> = {
  new: "Nuevo",
  contacted: "Contactado",
  qualified: "Cualificado",
  negotiating: "Negociando",
  won: "Ganado",
  lost: "Perdido",
}

export const LEAD_TYPE_LABELS: Record<string, string> = {
  inquiry: "Consulta",
  valuation: "Tasación",
  test_drive: "Prueba",
  callback: "Llamada",
  financing: "Financiación",
}

export const TEST_DRIVE_STATUS_LABELS: Record<string, string> = {
  requested: "Solicitada",
  confirmed: "Confirmada",
  completed: "Completada",
  cancelled: "Cancelada",
  no_show: "No presentado",
}
