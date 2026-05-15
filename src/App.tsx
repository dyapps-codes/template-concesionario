import { Routes, Route, Navigate, Outlet } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { ProtectedRoute } from "@dypai-ai/client-sdk/react"
import { SiteLayout } from "@/components/layout/SiteLayout"
import { AppLayout } from "@/components/layout/AppLayout"
import { Home } from "@/pages/public/Home"
import { Inventory } from "@/pages/public/Inventory"
import { VehicleDetail } from "@/pages/public/VehicleDetail"
import { Login } from "@/pages/auth/Login"
import { ForgotPassword } from "@/pages/auth/ForgotPassword"
import { ResetPassword } from "@/pages/auth/ResetPassword"
import { AdminDashboard } from "@/pages/admin/Dashboard"
import { AdminVehicles } from "@/pages/admin/Vehicles"
import { AdminVehicleDetail } from "@/pages/admin/VehicleDetail"
import { AdminLeads } from "@/pages/admin/Leads"
import { AdminLeadDetail } from "@/pages/admin/LeadDetail"
import { AdminTestDrives } from "@/pages/admin/TestDrives"
import { AdminSales } from "@/pages/admin/Sales"
import { AdminSettings } from "@/pages/admin/Settings"

function LoadingScreen() {
  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <Loader2 className="h-5 w-5 animate-spin text-accent" />
    </div>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/inventario" element={<Inventory />} />
        <Route path="/coche/:id" element={<VehicleDetail />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route
        element={
          <ProtectedRoute loadingComponent={<LoadingScreen />} unauthenticatedComponent={<Navigate to="/login" replace />}>
            <Outlet />
          </ProtectedRoute>
        }
      >
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/vehiculos" element={<AdminVehicles />} />
          <Route path="/admin/vehiculos/:id" element={<AdminVehicleDetail />} />
          <Route path="/admin/leads" element={<AdminLeads />} />
          <Route path="/admin/leads/:id" element={<AdminLeadDetail />} />
          <Route path="/admin/pruebas" element={<AdminTestDrives />} />
          <Route path="/admin/ventas" element={<AdminSales />} />
          <Route path="/admin/ajustes" element={<AdminSettings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
