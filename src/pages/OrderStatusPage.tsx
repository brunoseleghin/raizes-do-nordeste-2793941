import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Bell, Check, ChefHat, Clock, ShoppingBag, XCircle } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { stores } from "@/data/stores"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getOrder, orderStatusLabels, serviceModeLabels, subscribeOrders } from "@/lib/orders"
import type { OrderStatus } from "@/types"

// Etapas mostradas na linha do tempo, na ordem
const steps: { status: OrderStatus; label: string; icon: typeof Check }[] = [
  { status: "paid", label: "Recebido", icon: Check },
  { status: "preparing", label: "Em preparo", icon: ChefHat },
  { status: "ready", label: "Pronto", icon: Bell },
  { status: "completed", label: "Retirado", icon: ShoppingBag },
]

const hints: Partial<Record<OrderStatus, string>> = {
  paid: "A cozinha já recebeu seu pedido e vai começar a preparar.",
  preparing: "Seu pedido está sendo preparado com carinho.",
  ready: "Pode buscar no balcão! Vamos chamar pelo seu nome.",
  completed: "Bom apetite! Obrigado por escolher a Raízes do Nordeste.",
}

export default function OrderStatusPage() {
  const { id = "" } = useParams()
  const [order, setOrder] = useState(() => getOrder(id))

  // Atualiza sozinho quando a cozinha muda o status em outra aba
  useEffect(() => subscribeOrders(() => setOrder(getOrder(id))), [id])

  if (!order) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Pedido não encontrado.</p>
        <Link to="/" className="mt-4 inline-block text-primary underline">Voltar ao início</Link>
      </div>
    )
  }

  const store = stores.find((s) => s.id === order.storeId)
  const currentStep = steps.findIndex((s) => s.status === order.status)

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      {/* Número para chamada no balcão */}
      <div className="rounded-2xl bg-primary p-6 text-center text-primary-foreground">
        <p className="text-sm opacity-80">Pedido</p>
        <p className="font-display text-5xl tracking-wider">#{order.code}</p>
        <p className="mt-1 text-sm opacity-80">
          {order.customerName} · {serviceModeLabels[order.serviceMode]}
        </p>
      </div>

      {/* Status atual (anunciado pelo leitor de tela quando muda) */}
      <div aria-live="polite" className="text-center">
        <h1 className="font-display text-2xl">{orderStatusLabels[order.status]}</h1>
        {hints[order.status] && <p className="mt-1 text-muted-foreground">{hints[order.status]}</p>}
      </div>

      {order.status === "awaiting_payment" && (
        <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-4 text-center">
          <Clock className="size-8 text-muted-foreground" aria-hidden />
          <p className="text-sm">O pagamento deste pedido ainda não foi confirmado.</p>
          <Link to={`/pagamento/${order.id}`} className={cn(buttonVariants(), "rounded-full px-6")}>
            Concluir pagamento
          </Link>
        </div>
      )}

      {order.status === "cancelled" && (
        <div className="flex flex-col items-center gap-2 rounded-xl border bg-card p-4 text-center">
          <XCircle className="size-8 text-destructive" aria-hidden />
          <p className="text-sm text-muted-foreground">Este pedido foi cancelado e nada foi cobrado.</p>
        </div>
      )}

      {/* Linha do tempo */}
      {currentStep >= 0 && (
        <ol className="flex justify-between" aria-label="Andamento do pedido">
          {steps.map((step, i) => {
            const done = i <= currentStep
            const Icon = step.icon
            return (
              <li key={step.status} className="flex flex-1 flex-col items-center gap-1 text-center"
                aria-current={i === currentStep ? "step" : undefined}>
                <div className={cn(
                  "flex size-11 items-center justify-center rounded-full border-2 transition-colors",
                  done ? "border-secondary bg-secondary text-secondary-foreground" : "border-border text-muted-foreground",
                  i === currentStep && "ring-4 ring-secondary/25",
                )}>
                  <Icon className="size-5" aria-hidden />
                </div>
                <span className={cn("text-xs", done ? "font-semibold" : "text-muted-foreground")}>
                  {step.label}
                  <span className="sr-only">{done ? " (concluído)" : " (pendente)"}</span>
                </span>
              </li>
            )
          })}
        </ol>
      )}

      {/* Resumo */}
      <div className="space-y-2 rounded-xl border bg-card p-4">
        <p className="text-sm text-muted-foreground">
          Unidade <strong className="text-foreground">{store?.name ?? "—"}</strong>
        </p>
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between gap-2 text-sm">
            <span>
              {item.quantity}× {item.name}
              {item.optionNames.length > 0 && (
                <span className="block text-xs text-muted-foreground">{item.optionNames.join(" · ")}</span>
              )}
            </span>
            <span className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-2 font-semibold">
          <span>Total</span>
          <span className="text-primary">{formatPrice(order.total)}</span>
        </div>
      </div>

      <Link to="/cardapio" className="block text-center text-sm text-primary underline-offset-4 hover:underline">
        Fazer outro pedido
      </Link>
    </div>
  )
}