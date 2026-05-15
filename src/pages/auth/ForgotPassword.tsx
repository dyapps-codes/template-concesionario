import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@dypai-ai/client-sdk/react"
import { useDealership } from "@/lib/dealership-context"
import { toast } from "sonner"
import { Loader2, ArrowLeft, Mail, Car } from "lucide-react"

export function ForgotPassword() {
  const { resetPassword } = useAuth()
  const { settings } = useDealership()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await resetPassword(email)
    setLoading(false)
    if (error) { toast.error(error.message ?? "Error"); return }
    setSent(true)
  }
  return (
    <div className="grid lg:grid-cols-2 min-h-screen">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-foreground text-background">
        <Link to="/" className="font-display text-2xl tracking-tight flex items-center gap-2.5">
          <span className="h-10 w-10 grid place-items-center bg-accent text-accent-foreground"><Car className="h-4 w-4" /></span>
          {settings.dealership_name.toUpperCase()}
        </Link>
        <div className="space-y-4 max-w-md">
          <Mail className="h-8 w-8 text-accent" />
          <h2 className="display-massive text-5xl">RECUPERA<br />EL ACCESO.</h2>
        </div>
        <p className="text-[10px] uppercase tracking-[0.4em] text-background/40">DYPAI · Concesionario</p>
      </div>
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm space-y-6">
          {!sent ? (
            <form onSubmit={submit} className="space-y-6">
              <div><p className="editorial-eyebrow">Recuperar</p><h1 className="display-massive text-3xl mt-2">EMAIL</h1></div>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@concesionario.es" required autoFocus />
              <Button type="submit" className="w-full h-11 bg-accent text-accent-foreground hover:brightness-110 font-bold uppercase tracking-wider" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar enlace"}
              </Button>
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <div className="h-14 w-14 mx-auto bg-foreground text-background grid place-items-center rounded-full"><Mail className="h-6 w-6 text-accent" /></div>
              <h1 className="display-massive text-3xl">REVISA TU EMAIL.</h1>
              <p className="text-sm text-muted-foreground">Hemos enviado el enlace a <span className="font-medium text-foreground">{email}</span>.</p>
            </div>
          )}
          <Link to="/login" className="flex items-center justify-center gap-2 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" />Volver al login
          </Link>
        </div>
      </div>
    </div>
  )
}
