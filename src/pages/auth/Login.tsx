import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@dypai-ai/client-sdk/react"
import { useDealership } from "@/lib/dealership-context"
import { toast } from "sonner"
import { Loader2, ArrowRight, Car } from "lucide-react"

export function Login() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const { settings } = useDealership()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)
    if (error) { toast.error(error.message ?? "Credenciales inválidas"); return }
    navigate("/admin")
  }

  return (
    <div className="grid lg:grid-cols-2 min-h-screen">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-foreground text-background relative overflow-hidden">
        <div className="absolute inset-0 grid-overlay opacity-40" />
        <div className="absolute -top-32 -right-32 w-[400px] h-[400px] bg-accent/20 rounded-full blur-3xl" />
        <Link to="/" className="font-display text-2xl tracking-tight relative flex items-center gap-2.5">
          <span className="h-10 w-10 grid place-items-center bg-accent text-accent-foreground"><Car className="h-4 w-4" strokeWidth={2.4} /></span>
          {settings.dealership_name.toUpperCase()}
        </Link>
        <div className="relative space-y-5 max-w-md">
          <p className="text-[10px] uppercase tracking-[0.4em] text-accent font-bold">Panel staff</p>
          <h2 className="display-massive text-6xl">
            CADA LEAD<br /><span className="text-accent">CUENTA.</span>
          </h2>
          <p className="text-sm text-background/70 max-w-sm">
            Inventario, leads, pruebas y ventas. Todo en un panel pensado para vender más coches.
          </p>
        </div>
        <p className="relative text-[10px] uppercase tracking-[0.4em] text-background/40">Powered by DYPAI</p>
      </div>

      <div className="flex items-center justify-center p-8 bg-background">
        <form onSubmit={submit} className="w-full max-w-sm space-y-7">
          <div>
            <p className="editorial-eyebrow">Acceso staff</p>
            <h1 className="display-massive text-4xl mt-2">ENTRAR</h1>
            <p className="text-sm text-muted-foreground mt-1">Solo personal autorizado.</p>
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus required />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Contraseña</label>
                <Link to="/forgot-password" className="text-xs underline text-muted-foreground hover:text-foreground">¿Olvidaste?</Link>
              </div>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </div>
          <Button type="submit" className="w-full h-11 bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider gap-2" disabled={loading}>
            {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Entrando…</> : <>Entrar<ArrowRight className="h-3.5 w-3.5" /></>}
          </Button>
        </form>
      </div>
    </div>
  )
}
