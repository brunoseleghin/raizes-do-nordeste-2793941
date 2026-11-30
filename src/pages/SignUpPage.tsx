import { useState, type FormEvent, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { Heart, LogOut, ShieldCheck } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { logIn, logOut, signUp } from "@/lib/account"
import { useAccount } from "@/hooks/useAccount"

type Mode = "signup" | "login"
type Errors = Partial<Record<"name" | "email" | "password" | "terms" | "form", string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUpPage() {
  const customer = useAccount()
  const [mode, setMode] = useState<Mode>("signup")

  // Já logado: mostra a conta
  if (customer) {
    return (
      <div className="mx-auto max-w-md space-y-6 py-4">
        <div>
          <h1 className="font-display text-3xl">Olá, {customer.name.split(" ")[0]}!</h1>
          <p className="text-muted-foreground">{customer.email}</p>
        </div>
        <div className="grid gap-3">
          <Link to="/fidelidade" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "justify-start gap-3")}>
            <Heart className="size-5 text-primary" aria-hidden /> Meu Xodó (pontos)
          </Link>
          <Link to="/privacidade" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "justify-start gap-3")}>
            <ShieldCheck className="size-5 text-secondary" aria-hidden /> Central de Privacidade
          </Link>
          <Button variant="ghost" size="lg" className="justify-start gap-3" onClick={logOut}>
            <LogOut className="size-5" aria-hidden /> Sair
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <h1 className="font-display text-3xl">{mode === "signup" ? "Criar conta" : "Entrar"}</h1>

      <div role="tablist" aria-label="Acesso" className="grid grid-cols-2 rounded-full border bg-card p-1">
        {(["signup", "login"] as Mode[]).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
            className={cn("rounded-full py-2 text-sm font-semibold transition",
              mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
            {m === "signup" ? "Criar conta" : "Já tenho conta"}
          </button>
        ))}
      </div>

      {mode === "signup" ? <SignUpForm /> : <LogInForm />}
    </div>
  )
}

function Field({ id, label, error, hint, children }: {
  id: string; label: string; error?: string; hint?: string; children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

function SignUpForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [terms, setTerms] = useState(false)
  const [loyalty, setLoyalty] = useState(false) // nada vem marcado de fábrica
  const [marketing, setMarketing] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (name.trim().length < 2) next.name = "Informe seu nome."
    if (!EMAIL_RE.test(email.trim())) next.email = "Informe um e-mail válido."
    if (password.length < 8) next.password = "A senha precisa ter pelo menos 8 caracteres."
    if (!terms) next.terms = "Para criar a conta, é preciso aceitar os termos e a política de privacidade."
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSending(true)
    const result = await signUp({ name, email, phone, password, consents: { terms, loyalty, marketing } })
    setSending(false)
    if (result === "email_taken") setErrors({ email: "Este e-mail já tem conta. Use a aba “Já tenho conta”." })
  }

  const describedBy = (field: keyof Errors, hint = false) =>
    errors[field] ? `${field}-error` : hint ? `${field}-hint` : undefined

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="name" label="Nome" error={errors.name}>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60}
          aria-invalid={!!errors.name} aria-describedby={describedBy("name")} />
      </Field>
      <Field id="email" label="E-mail" error={errors.email}>
        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email"
          aria-invalid={!!errors.email} aria-describedby={describedBy("email")} />
      </Field>
      <Field id="phone" label="Celular (opcional)" hint="Só para avisos do pedido, se você quiser.">
        <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel"
          aria-describedby="phone-hint" />
      </Field>
      <Field id="password" label="Senha" error={errors.password} hint="Mínimo de 8 caracteres.">
        <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password" aria-invalid={!!errors.password} aria-describedby={describedBy("password", true)} />
      </Field>

            {/* Consentimentos separados por finalidade (LGPD, art. 8º) */}
      <div className="rounded-xl border bg-card p-4">
        <fieldset className="space-y-3">
          <legend className="mb-3 text-sm font-semibold">Seus dados, suas escolhas</legend>

          <label className="flex gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" checked={terms}
              onChange={(e) => setTerms(e.target.checked)} aria-invalid={!!errors.terms}
              aria-describedby={errors.terms ? "terms-error" : undefined} />
            <span>
              Li e aceito os termos de uso e a{" "}
              <Link to="/privacidade" className="text-primary underline underline-offset-4">política de privacidade</Link>.{" "}
              <span className="text-muted-foreground">(obrigatório)</span>
            </span>
          </label>
          {errors.terms && <p id="terms-error" role="alert" className="text-sm text-destructive">{errors.terms}</p>}

          <label className="flex gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" checked={loyalty}
              onChange={(e) => setLoyalty(e.target.checked)} />
            <span>
              Quero participar do <strong>Xodó</strong>: guardar meu histórico de pedidos para somar pontos e trocar por
              recompensas. <span className="text-muted-foreground">(opcional)</span>
            </span>
          </label>

          <label className="flex gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]" checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)} />
            <span>
              Quero receber ofertas e novidades por e-mail. <span className="text-muted-foreground">(opcional)</span>
            </span>
          </label>

          <p className="text-xs text-muted-foreground">
            Você pode mudar essas escolhas ou apagar sua conta a qualquer momento na Central de Privacidade.
          </p>
        </fieldset>
      </div>

      <Button type="submit" size="lg" className="w-full rounded-full" disabled={sending}>
        {sending ? "Criando conta…" : "Criar conta"}
      </Button>
    </form>
  )
}

function LogInForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSending(true)
    const customer = await logIn(email, password)
    setSending(false)
    // Mensagem genérica: não revela se o e-mail existe (segurança)
    if (!customer) setError("E-mail ou senha incorretos.")
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field id="login-email" label="E-mail">
        <Input id="login-email" type="email" value={email} autoComplete="email"
          onChange={(e) => { setEmail(e.target.value); setError("") }} />
      </Field>
      <Field id="login-password" label="Senha">
        <Input id="login-password" type="password" value={password} autoComplete="current-password"
          onChange={(e) => { setPassword(e.target.value); setError("") }} />
      </Field>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" size="lg" className="w-full rounded-full" disabled={sending}>
        {sending ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  )
}