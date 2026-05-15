import { useEffect, useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@dypai-ai/client-sdk/react"
import { useDealership } from "@/lib/dealership-context"
import { toast } from "sonner"
import { Loader2, ArrowLeft, KeyRound, Eye, EyeOff, Car } from "lucide-react"

export function ResetPassword() {
  const navigate = useNavigate()
  const { setPassword: doSet, isAuthenticated, authEvent } = useAuth()
  const { settings } = useDealership()
  const [pwd, setPwd] = useState("")
  const [pwd2, setPwd2] = useState("")
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [valid, setValid] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (authEvent === "PASSWORD_RECOVERY" || isAuthenticated) setValid(true)
    setChecking(false)
  }, [authEvent, isAuthenticated])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pwd.length < 8) { toast.error("Mínimo 8 caracteres"); return }
    if (pwd !== pwd2) { toast.error("No coinciden"); return }
    setLoading(true)
    const { error } = await doSet(pwd)
    setLoading(false)
    if (error) { toast.error(error.message ?? "Error"); return }
    toast.success("Contraseña actualizada")
    navigate("/admin")
  }

  if (checking) return null
  return (
    <div className="grid lg:grid-cols-2 min-h-screen">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-foreground text-background">
        <Link to="/" className="font-display text-2xl tracking-tight flex items-center gap-2.5">
          <span className="h-10 w-10 grid place-items-center bg-accent text-accent-foreground"><Car className="h-4 w-4" /></span>
          {settings.dealership_name.toUpperCase()}
        </Link>
        <div className="space-y-4 max-w-md">
          <KeyRound className="h-8 w-8 text-accent" />
          <h2 className="display-massive text-5xl">NUEVA<br />CONTRASEÑA.</h2>
        </div>
        <p className="text-[10px] uppercase tracking-[0.4em] text-background/40">DYPAI · Concesionario</p>
      </div>
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm space-y-6">
          {!valid ? (
            <div className="space-y-3 text-center">
              <h1 className="display-massive text-3xl">ENLACE CADUCADO</h1>
              <Link to="/forgot-password"><Button className="bg-accent text-accent-foreground hover:brightness-110 h-11 w-full mt-3 font-bold uppercase tracking-wider">Pedir uno nuevo</Button></Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div><p className="editorial-eyebrow">Nueva contraseña</p><h1 className="display-massive text-3xl mt-2">ALGO FUERTE</h1></div>
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Contraseña</label>
                <div className="relative">
                  <Input type={show ? "text" : "password"} value={pwd} onChange={(e) => setPwd(e.target.value)} className="pr-10" autoFocus />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wider text-muted-foreground font-bold">Repetir</label>
                <Input type="password" value={pwd2} onChange={(e) => setPwd2(e.target.value)} />
              </div>
              <Button type="submit" className="w-full h-11 bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Actualizar"}
              </Button>
            </form>
          )}
          <Link to="/login" className="flex items-center justify-center gap-2 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" />Volver al login
          </Link>
        </div>
      </div>
    </div>
  )
}
