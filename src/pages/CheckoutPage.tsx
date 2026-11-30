import { useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatPrice } from "@/lib/format"
import { createOrder, paymentMethodLabels, serviceModeLabels } from "@/lib/orders"
import { useSelectedStore } from "@/context/useSelectedStore"
import { useCart } from "@/context/useCart"
import type { PaymentMethod, ServiceMode } from "@/types"
import { useAccount } from "@/hooks/useAccount"
import { pointsFor } from "@/lib/loyalty"

const serviceModes: ServiceMode[] = ["takeaway", "dine_in"]
const paymentMethods: PaymentMethod[] = ["pix", "credit", "debit"]

const optionClass =
  "flex cursor-pointer items-center gap-3 rounded-lg border bg-card p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/5"

export default function CheckoutPage() {
  const { store } = useSelectedStore()
  const { items, count, subtotal, clear } = useCart()
  const navigate = useNavigate()

  const customer = useAccount()
const [customerName, setCustomerName] = useState(() => customer?.name.split(" ")[0] ?? "")
  const [serviceMode, setServiceMode] = useState<ServiceMode>("takeaway")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix")
  const [error, setError] = useState("")
  const [placed, setPlaced] = useState(false) // pedido já enviado: não redirecionar para a sacola

  if (!store) return <Navigate to="/" replace />
  if (items.length === 0 && !placed) return <Navigate to="/carrinho" replace />

    const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const name = customerName.trim()
    if (name.length < 2) {
      setError("Informe seu nome para chamarmos quando o pedido ficar pronto.")
      return
    }
    const order = createOrder({
      storeId: store.id,
      channel: "app",
      customerName: name,
      serviceMode,
      paymentMethod,
      items,
      total: subtotal,
      customerId: customer?.id
    })
    setPlaced(true) // ← linha nova
    navigate(`/pagamento/${order.id}`, { replace: true })
    clear()
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6 pb-8" noValidate>
      <Link to="/carrinho" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Sacola
      </Link>

      <div>
        <h1 className="font-display text-3xl">Finalizar pedido</h1>
        <p className="text-sm text-muted-foreground">
          Unidade <strong className="text-foreground">{store.name}</strong>
        </p>
      </div>

      {/* Nome para chamada */}
      <div className="space-y-2">
        <label htmlFor="customerName" className="font-semibold">Seu nome</label>
        <Input
          id="customerName" value={customerName} maxLength={40} autoComplete="given-name"
          onChange={(e) => { setCustomerName(e.target.value); setError("") }}
          placeholder="Como devemos te chamar no balcão?"
          aria-invalid={!!error} aria-describedby={error ? "name-error" : "name-hint"}
        />
        {error ? (
          <p id="name-error" role="alert" className="text-sm text-destructive">{error}</p>
        ) : (
          <p id="name-hint" className="text-xs text-muted-foreground">
            Usamos só o primeiro nome, apenas para a chamada do pedido.
          </p>
        )}
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">Como vai consumir?</legend>
        <div className="grid grid-cols-2 gap-2">
          {serviceModes.map((mode) => (
            <label key={mode} className={optionClass}>
              <input type="radio" name="serviceMode" className="size-4 accent-[var(--primary)]"
                checked={serviceMode === mode} onChange={() => setServiceMode(mode)} />
              {serviceModeLabels[mode]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">Forma de pagamento</legend>
        {paymentMethods.map((method) => (
          <label key={method} className={optionClass}>
            <input type="radio" name="paymentMethod" className="size-4 accent-[var(--primary)]"
              checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} />
            {paymentMethodLabels[method]}
          </label>
        ))}
      </fieldset>

      {/* Resumo */}
      <div className="space-y-2 rounded-xl border bg-card p-4">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between gap-2 text-sm">
            <span>{item.quantity}× {item.name}</span>
            <span className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-2 text-lg font-semibold">
          <span>Total ({count} {count === 1 ? "item" : "itens"})</span>
          <span className="text-primary">{formatPrice(subtotal)}</span>
        </div>
      </div>

      {customer?.consents.loyalty ? (
        <p className="rounded-lg bg-accent/40 p-3 text-center text-sm">
          Você vai ganhar <strong>{pointsFor(subtotal)} pontos</strong> no Xodó com este pedido.
        </p>
      ) : !customer ? (
        <p className="text-center text-sm text-muted-foreground">
          <Link to="/cadastro" className="text-primary underline underline-offset-4">Entre na sua conta</Link>{" "}
          para ganhar pontos no Xodó.
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full rounded-full">
        Ir para o pagamento
      </Button>
    </form>
  )
}