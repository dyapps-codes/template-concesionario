import { Outlet, useLocation, useNavigate, NavLink, Link } from "react-router-dom"
import { useAuth } from "@dypai-ai/client-sdk/react"
import { useDealership } from "@/lib/dealership-context"
import { useState } from "react"
import {
  LayoutDashboard, Car, Inbox, CalendarDays, Receipt,
  Settings as SettingsIcon, LogOut, Menu, X, ExternalLink,
} from "lucide-react"
import { cn } from "@/lib/utils"

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/vehiculos", label: "Vehículos", icon: Car },
  { to: "/admin/leads", label: "Leads", icon: Inbox },
  { to: "/admin/pruebas", label: "Pruebas", icon: CalendarDays },
  { to: "/admin/ventas", label: "Ventas", icon: Receipt },
  { to: "/admin/ajustes", label: "Ajustes", icon: SettingsIcon },
]

export function AppLayout() {
  const { user, signOut } = useAuth()
  const { settings } = useDealership()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    navigate("/login")
  }

  const Sidebar = (
    <div className="flex flex-col h-full">
      <div className="h-16 flex items-center px-5 border-b border-sidebar-border gap-3">
        <div className="h-9 w-9 grid place-items-center bg-accent text-accent-foreground">
          <Car className="h-4 w-4" strokeWidth={2.4} />
        </div>
        <p className="font-display text-base tracking-tight text-sidebar-foreground truncate">{settings.dealership_name.toUpperCase()}</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/60",
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
      <div className="border-t border-sidebar-border p-3 space-y-1">
        <a href="/" target="_blank" rel="noopener noreferrer"
           className="flex items-center gap-3 px-3 py-2 text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors">
          <ExternalLink className="h-3.5 w-3.5" />Ver web pública
        </a>
        <div className="flex items-center justify-between px-3 py-2">
          <div className="min-w-0">
            <p className="text-xs text-sidebar-foreground/60 truncate">{user?.email ?? ""}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/50">Staff</p>
          </div>
          <button onClick={handleLogout} className="h-7 w-7 grid place-items-center text-sidebar-foreground/60 hover:text-destructive">
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )

  const titleByPath: Record<string, string> = {
    "/admin": "Dashboard",
    "/admin/vehiculos": "Vehículos",
    "/admin/leads": "Leads",
    "/admin/pruebas": "Pruebas",
    "/admin/ventas": "Ventas",
    "/admin/ajustes": "Ajustes",
  }
  let title = titleByPath[location.pathname] ?? "Panel"
  if (location.pathname.startsWith("/admin/vehiculos/")) title = "Vehículo"
  if (location.pathname.startsWith("/admin/leads/")) title = "Lead"

  return (
    <div className="flex h-screen bg-background">
      <button onClick={() => setOpen(true)} className="fixed top-4 left-4 z-40 lg:hidden h-9 w-9 grid place-items-center bg-card border border-border">
        <Menu className="h-4 w-4" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-foreground/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-4 h-7 w-7 grid place-items-center text-sidebar-foreground/60">
              <X className="h-3.5 w-3.5" />
            </button>
            {Sidebar}
          </div>
        </div>
      )}
      <aside className="hidden lg:flex flex-col w-56 bg-sidebar text-sidebar-foreground border-r border-sidebar-border shrink-0">
        {Sidebar}
      </aside>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-6 lg:px-8 border-b border-border bg-card pl-14 lg:pl-8">
          <div>
            <p className="editorial-eyebrow">Admin</p>
            <h1 className="font-display text-2xl tracking-tight uppercase">{title}</h1>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
