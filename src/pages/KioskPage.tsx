import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useSearchParams } from "react-router-dom"
import {
  CheckCircle2, CreditCard, Loader2, Minus, Plus, QrCode, ShoppingBag, Trash2, Utensils, X, XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { stores } from "@/data/stores"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import { availabilityLabel, currentDayPart, dayPartLabels, dayParts, getStoreMenu, toMonthDay } from "@/lib/menu"
import { createOrder, recordPayment, serviceModeLabels, updateOrderStatus } from "@/lib/orders"
import { requestPayment } from "@/lib/payment-gateway"
import type {
  CartItem, DayPart, Option, Order, PaymentMethod, PaymentResponse, PaymentResult, Product, ServiceMode,
} from "@/types"

type Step = "welcome" | "menu" | "payment" | "done"

const IDLE_MS = 90_000 // sem toque por 90 s: volta ao início (privacidade do próximo cliente)
const DONE_MS = 15_000 // tela final volta sozinha

const methods: { value: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { value: "credit", label: "Crédito", icon: CreditCard },
  { value: "debit", label: "Débito", icon: CreditCard },
  { value: "pix", label: "Pix", icon: QrCode },
]

export default function KioskPage() {
  const { code } = useParams()
  const [params] = useSearchParams()
  const store = stores.find((s) => s.code === (code ?? params.get("loja")))

  const [step, setStep] = useState<Step>("welcome")
  const [serviceMode, setServiceMode] = useState<ServiceMode>("takeaway")
  const [dayPart, setDayPart] = useState<DayPart>(() => currentDayPart())
  const [cart, setCart] = useState<CartItem[]>([])
  const [choosing, setChoosing] = useState<Product | null>(null)
  const [order, setOrder] = useState<Order | null>(null)
  const [processing, setProcessing] = useState(false)
  const [response, setResponse] = useState<PaymentResponse | null>(null)
  const [scenario, setScenario] = useState<PaymentResult>("approved")

  const menu = useMemo(() => (store ? getStoreMenu(store, toMonthDay(new Date())) : []), [store])
  const total = cart.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
  const count = cart.reduce((sum, i) => sum + i.quantity, 0)

  // Zera tudo para o próximo cliente
  const reset = useCallback(() => {
    setStep("welcome")
    setServiceMode("takeaway")
    setDayPart(currentDayPart())
    setCart([])
    setChoosing(null)
    setOrder(null)
    setProcessing(false)
    setResponse(null)
  }, [])

  // Inatividade: qualquer toque reinicia o contador
  useEffect(() => {
    if (step === "welcome") return
    const limit = step === "done" ? DONE_MS : IDLE_MS
    let timer = setTimeout(reset, limit)
    const restart = () => {
      clearTimeout(timer)
      timer = setTimeout(reset, limit)
    }
    window.addEventListener("pointerdown", restart)
    window.addEventListener("keydown", restart)
    return () => {
      clearTimeout(timer)
      window.removeEventListener("pointerdown", restart)
      window.removeEventListener("keydown", restart)
    }
  }, [step, reset])

  if (!store) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="font-display text-3xl">Totem não configurado</h1>
        <p className="text-muted-foreground">Informe a unidade na URL, por exemplo:</p>
        <ul className="font-mono text-sm">
          {stores.map((s) => <li key={s.id}>/totem?loja={s.code}</li>)}
        </ul>
      </div>
    )
  }

  // ---------- Sacola ----------
  const addToCart = (product: Product, chosen: Option[]) => {
    const optionIds = chosen.map((o) => o.id)
    const key = [...optionIds].sort().join()
    const unitPrice = product.price + chosen.reduce((sum, o) => sum + o.extraPrice, 0)
    setCart((prev) => {
      const found = prev.find((i) => i.productId === product.id && [...i.optionIds].sort().join() === key)
      return found
        ? prev.map((i) => (i === found ? { ...i, quantity: i.quantity + 1 } : i))
        : [...prev, {
            id: crypto.randomUUID(), productId: product.id, name: product.name, unitPrice,
            optionIds, optionNames: chosen.map((o) => o.name), quantity: 1,
          }]
    })
  }

  const changeQuantity = (id: string, delta: number) =>
    setCart((prev) =>
      prev.flatMap((i) => {
        if (i.id !== id) return [i]
        const quantity = i.quantity + delta
        return quantity <= 0 ? [] : [{ ...i, quantity: Math.min(quantity, 20) }]
      }),
    )

  const tapProduct = (product: Product) =>
    product.variants || product.addons ? setChoosing(product) : addToCart(product, [])

  // ---------- Pagamento ----------
  const pay = async (target: Order, chosen: PaymentResult) => {
    setProcessing(true)
    setResponse(null)
    const res = await requestPayment(target, chosen)
    setOrder(recordPayment(target.id, res) ?? target)
    setResponse(res)
    setProcessing(false)
    if (res.result === "approved") setStep("done")
  }

  const chooseMethod = (method: PaymentMethod) => {
    const created = createOrder({
      storeId: store.id,
      channel: "kiosk",
      customerName: "", // totem não coleta dados pessoais: chamada pelo número
      serviceMode,
      paymentMethod: method,
      items: cart,
      total,
    })
    setOrder(created)
    void pay(created, scenario)
  }

  const cancelPayment = () => {
    if (order) updateOrderStatus(order.id, "cancelled")
    setOrder(null)
    setResponse(null)
    setStep("menu") // a sacola continua montada
  }

  // ---------- Telas ----------
  if (step === "welcome") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-10 bg-primary p-8 text-center text-primary-foreground">
        <div>
          <p className="font-display text-6xl md:text-7xl">Raízes</p>
          <p className="mt-2 tracking-[0.4em]">DO NORDESTE</p>
          <p className="mt-4 text-sm opacity-80">{store.name}</p>
        </div>
        <p className="font-display text-3xl md:text-4xl">Toque para começar</p>
        <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
          {(["takeaway", "dine_in"] as ServiceMode[]).map((mode) => (
            <button key={mode} type="button"
              onClick={() => { setServiceMode(mode); setStep("menu") }}
              className="flex flex-col items-center gap-3 rounded-3xl bg-background p-8 text-2xl font-semibold text-foreground shadow-lg transition active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent">
              {mode === "takeaway" ? <ShoppingBag className="size-12 text-primary" aria-hidden /> : <Utensils className="size-12 text-primary" aria-hidden />}
              {serviceModeLabels[mode]}
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (step === "done" && order) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-8 text-center">
        <CheckCircle2 className="size-20 text-secondary" aria-hidden />
        <p className="text-2xl">Pedido confirmado!</p>
        <div aria-live="polite" className="rounded-3xl bg-primary px-12 py-8 text-primary-foreground">
          <p className="text-lg opacity-80">Seu número</p>
          <p className="font-display text-8xl tracking-wider">#{order.code}</p>
        </div>
        <p className="max-w-md text-lg text-muted-foreground">
          Acompanhe o painel e retire no balcão quando seu número for chamado.
        </p>
        <Button size="lg" className="h-14 rounded-full px-10 text-lg" onClick={reset}>Novo pedido</Button>
        <p className="text-sm text-muted-foreground">Esta tela volta ao início automaticamente.</p>
      </div>
    )
  }

  if (step === "payment") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-8">
        <div className="text-center">
          <h1 className="font-display text-4xl">Pagamento</h1>
          <p className="mt-2 text-3xl font-semibold text-primary">{formatPrice(total)}</p>
        </div>

        <div aria-live="polite" className="w-full max-w-xl rounded-3xl border bg-card p-8 text-center">
          {processing && (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="size-14 animate-spin text-primary" aria-hidden />
              <p className="text-xl font-semibold">Processando pagamento…</p>
              {order?.paymentMethod !== "pix" && <p className="text-muted-foreground">Siga as instruções na maquininha.</p>}
            </div>
          )}

          {!processing && !order && (
            <div className="space-y-4">
              <p className="text-xl">Como você quer pagar?</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {methods.map((m) => (
                  <button key={m.value} type="button" onClick={() => chooseMethod(m.value)}
                    className="flex flex-col items-center gap-2 rounded-2xl border-2 p-6 text-xl font-semibold transition active:scale-95 hover:border-primary focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring">
                    <m.icon className="size-10 text-primary" aria-hidden />
                    {m.label}
                  </button>
                ))}
              </div>
              <Button variant="ghost" size="lg" onClick={() => setStep("menu")}>Voltar ao cardápio</Button>
            </div>
          )}

          {!processing && order && response?.result === "pending" && (
            <div className="flex flex-col items-center gap-4">
              <p className="text-xl font-semibold">Escaneie o QR Code com o app do seu banco</p>
              <div className="rounded-2xl border-2 border-dashed p-6">
                <QrCode className="size-48" aria-label="QR Code Pix (simulado)" />
              </div>
              <Button size="lg" className="h-14 w-full rounded-full text-lg" onClick={() => pay(order, "approved")}>Já paguei</Button>
              <Button variant="ghost" onClick={cancelPayment}>Cancelar</Button>
            </div>
          )}

          {!processing && order && (response?.result === "declined" || response?.result === "error") && (
            <div className="flex flex-col items-center gap-4">
              <XCircle className="size-14 text-destructive" aria-hidden />
              <p role="alert" className="text-xl font-semibold">
                {response.result === "declined" ? "Pagamento recusado" : "Falha na comunicação"}
              </p>
              <p className="text-muted-foreground">{response.message}</p>
              <Button size="lg" className="h-14 w-full rounded-full text-lg" onClick={() => pay(order, scenario)}>Tentar novamente</Button>
              <Button variant="ghost" onClick={cancelPayment}>Escolher outra forma de pagamento</Button>
            </div>
          )}
        </div>

        {/* Painel de demonstração do gateway simulado */}
        <fieldset className="rounded-xl border border-dashed px-4 py-2 text-sm">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Simulação do gateway (demonstração)
          </legend>
          <div className="flex flex-wrap gap-3">
            {([["approved", "Aprovar"], ["declined", "Recusar"], ["error", "Falha"]] as const).map(([value, label]) => (
              <label key={value} className="flex items-center gap-1">
                <input type="radio" name="kiosk-scenario" className="accent-[var(--primary)]"
                  checked={scenario === value} onChange={() => setScenario(value)} disabled={processing} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    )
  }

  // step === "menu"
  const items = menu.filter((m) => m.product.dayPart === dayPart)

  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_380px]">
      <main className="flex flex-col">
        <header className="flex items-center justify-between gap-4 bg-primary px-6 py-4 text-primary-foreground">
          <div>
            <p className="font-display text-3xl">Raízes do Nordeste</p>
            <p className="text-sm opacity-80">{store.name} · {serviceModeLabels[serviceMode]}</p>
          </div>
          <Button variant="secondary" size="lg" className="rounded-full" onClick={reset}>
            <X className="size-5" aria-hidden /> Cancelar
          </Button>
        </header>

        {/* Abas por momento do dia */}
        <nav aria-label="Momentos do dia" className="flex gap-2 overflow-x-auto border-b px-6 py-3">
          {dayParts.map((dp) => (
            <button key={dp} type="button" aria-pressed={dayPart === dp} onClick={() => setDayPart(dp)}
              className={cn("shrink-0 rounded-full px-5 py-3 text-lg font-semibold transition",
                dayPart === dp ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70")}>
              {dayPartLabels[dp]}
            </button>
          ))}
        </nav>

        <div className="grid flex-1 content-start gap-4 p-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map(({ product, availability }) => {
            const available = availability === "available"
            return (
              <button key={product.id} type="button" disabled={!available} onClick={() => tapProduct(product)}
                aria-label={available ? `Adicionar ${product.name}, ${formatPrice(product.price)}` : `${product.name}: ${availabilityLabel[availability]}`}
                className="flex flex-col overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition active:scale-[0.98] enabled:hover:border-primary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring">
                <img src={product.image} alt="" className={cn("aspect-[4/3] w-full object-cover", !available && "grayscale")} />
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <p className="text-lg font-semibold">{product.name}</p>
                  {available ? (
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <span className="text-xl font-semibold text-primary">{formatPrice(product.price)}</span>
                      <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Plus className="size-6" aria-hidden />
                      </span>
                    </div>
                  ) : (
                    <p className="mt-auto text-sm text-muted-foreground">{availabilityLabel[availability]}</p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </main>

      {/* Sacola lateral */}
      <aside aria-label="Sacola" className="flex flex-col border-t bg-card lg:sticky lg:top-0 lg:h-svh lg:border-t-0 lg:border-l">
        <h2 className="border-b px-6 py-4 text-xl font-semibold">Seu pedido</h2>
        <ul className="flex-1 space-y-3 overflow-y-auto p-6" aria-live="polite">
          {cart.length === 0 && <li className="text-center text-muted-foreground">Toque nos produtos para adicionar.</li>}
          {cart.map((item) => (
            <li key={item.id} className="space-y-2 rounded-xl border p-3">
              <div className="flex justify-between gap-2">
                <p className="font-semibold">{item.name}</p>
                <p className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</p>
              </div>
              {item.optionNames.length > 0 && <p className="text-sm text-muted-foreground">{item.optionNames.join(" · ")}</p>}
              <div className="flex items-center gap-2">
                <Button size="icon" variant="outline" className="size-10 rounded-full" aria-label={`Diminuir ${item.name}`}
                  onClick={() => changeQuantity(item.id, -1)}>
                  {item.quantity === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
                </Button>
                <span className="w-8 text-center text-lg font-semibold">{item.quantity}</span>
                <Button size="icon" variant="outline" className="size-10 rounded-full" aria-label={`Aumentar ${item.name}`}
                  onClick={() => changeQuantity(item.id, 1)}>
                  <Plus className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <div className="space-y-3 border-t p-6">
          <div className="flex justify-between text-xl font-semibold">
            <span>Total ({count})</span>
            <span className="text-primary">{formatPrice(total)}</span>
          </div>
          <Button size="lg" className="h-14 w-full rounded-full text-lg" disabled={cart.length === 0}
            onClick={() => setStep("payment")}>
            Pagar
          </Button>
        </div>
      </aside>

      {choosing && (
        <OptionsSheet product={choosing} onClose={() => setChoosing(null)}
          onConfirm={(chosen) => { addToCart(choosing, chosen); setChoosing(null) }} />
      )}
    </div>
  )
}

// Painel para escolher variação obrigatória e adicionais antes de adicionar
function OptionsSheet({ product, onClose, onConfirm }: {
  product: Product
  onClose: () => void
  onConfirm: (chosen: Option[]) => void
}) {
  const [variantId, setVariantId] = useState(product.variants?.options[0]?.id ?? null)
  const [addonIds, setAddonIds] = useState<string[]>([])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const variant = product.variants?.options.find((o) => o.id === variantId)
  const addons = product.addons?.options.filter((o) => addonIds.includes(o.id)) ?? []
  const chosen = [...(variant ? [variant] : []), ...addons]
  const price = product.price + chosen.reduce((sum, o) => sum + o.extraPrice, 0)
  const max = product.addons?.max ?? 0

  const optionClass = "flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 text-lg has-[:checked]:border-primary has-[:disabled]:opacity-50"

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="sheet-title" onClick={(e) => e.stopPropagation()}
        className="max-h-[90svh] w-full max-w-lg space-y-5 overflow-y-auto rounded-t-3xl bg-background p-6 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="sheet-title" className="font-display text-2xl">{product.name}</h2>
          <Button size="icon" variant="ghost" aria-label="Fechar" onClick={onClose}><X className="size-5" /></Button>
        </div>

        {product.variants && (
          <fieldset className="space-y-2">
            <legend className="mb-2 font-semibold">{product.variants.title}</legend>
            {product.variants.options.map((o) => (
              <label key={o.id} className={optionClass}>
                <input type="radio" name="kiosk-variant" className="size-5 accent-[var(--primary)]"
                  checked={variantId === o.id} onChange={() => setVariantId(o.id)} />
                <span className="flex-1">{o.name}</span>
                {o.extraPrice > 0 && <span className="text-muted-foreground">+ {formatPrice(o.extraPrice)}</span>}
              </label>
            ))}
          </fieldset>
        )}

        {product.addons && (
          <fieldset className="space-y-2">
            <legend className="mb-2 font-semibold">Adicionais (até {max})</legend>
            {product.addons.options.map((o) => {
              const checked = addonIds.includes(o.id)
              return (
                <label key={o.id} className={optionClass}>
                  <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={checked}
                    disabled={!checked && addonIds.length >= max}
                    onChange={() => setAddonIds((prev) => (checked ? prev.filter((x) => x !== o.id) : [...prev, o.id]))} />
                  <span className="flex-1">{o.name}</span>
                  {o.extraPrice > 0 && <span className="text-muted-foreground">+ {formatPrice(o.extraPrice)}</span>}
                </label>
              )
            })}
          </fieldset>
        )}

        <Button size="lg" className="h-14 w-full rounded-full text-lg" onClick={() => onConfirm(chosen)}>
          Adicionar · {formatPrice(price)}
        </Button>
      </div>
    </div>
  )
}