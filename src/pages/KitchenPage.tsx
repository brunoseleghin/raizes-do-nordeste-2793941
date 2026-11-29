import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Bell, ChefHat, Clock, Inbox } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { stores } from "@/data/stores"
import { cn } from "@/lib/utils"
import { loadOrders, serviceModeLabels, subscribeOrders, updateOrderStatus } from "@/lib/orders"
import type { Order, OrderStatus } from "@/types"

// Colunas do quadro: cada uma avança o pedido para o próximo status
const columns: { status: OrderStatus; title: string; next: OrderStatus; action: string; icon: typeof Inbox }[] = [
  { status: "paid", title: "Recebidos", next: "preparing", action: "Iniciar preparo", icon: Inbox },
  { status: "preparing", title: "Em preparo", next: "ready", action: "Marcar como pronto", icon: ChefHat },
  { status: "ready", title: "Prontos", next: "completed", action: "Entregue ao cliente", icon: Bell },
]

const LATE_MINUTES = 15 // a partir daqui o tempo fica em vermelho

const minutesSince = (iso: string, now: number) => Math.floor((now - new Date(iso).getTime()) / 60000)

export default function KitchenPage() {
  const [params, setParams] = useSearchParams()
  const store = stores.find((s) => s.code === params.get("loja")) ?? stores[0]

  const [orders, setOrders] = useState(loadOrders)
  const [now, setNow] = useState(() => Date.now())

  // Recebe pedidos novos (app/totem em outra aba) e atualiza o relógio a cada 30 s
  useEffect(() => subscribeOrders(() => setOrders(loadOrders())), [])
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])

  const advance = (order: Order, next: OrderStatus) => {
    updateOrderStatus(order.id, next)
    setOrders(loadOrders())
  }

  // Só pedidos pagos desta unidade; os mais antigos primeiro (fila)
  const storeOrders = orders
    .filter((o) => o.storeId === store.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  return (
    <div className="min-h-svh bg-muted/40">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-background px-4 py-3 md:px-6">
        <div>
          <h1 className="font-display text-2xl text-primary">Cozinha</h1>
          <p className="text-sm text-muted-foreground">Fila de pedidos pagos</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Unidade</span>
          <select
            value={store.code}
            onChange={(e) => setParams({ loja: e.target.value })}
            className="rounded-lg border bg-card px-3 py-2 font-semibold"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.code}>{s.code} · {s.name}</option>
            ))}
          </select>
        </label>
      </header>

      <main className="grid gap-4 p-4 md:grid-cols-3 md:p-6">
        {columns.map((col) => {
          const list = storeOrders.filter((o) => o.status === col.status)
          const Icon = col.icon
          return (
            <section key={col.status} aria-labelledby={`col-${col.status}`} className="flex flex-col gap-3">
              <h2 id={`col-${col.status}`} className="flex items-center gap-2 font-semibold">
                <Icon className="size-5" aria-hidden />
                {col.title}
                <Badge variant="secondary" className="ml-auto">{list.length}</Badge>
              </h2>

              {list.length === 0 && (
                <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                  Nenhum pedido
                </p>
              )}

              {list.map((order) => {
                const minutes = minutesSince(order.createdAt, now)
                return (
                  <article key={order.id} className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-3xl leading-none">#{order.code}</p>
                        <p className="mt-1 text-sm">{order.customerName}</p>
                      </div>
                      <div className="text-right text-xs">
                        <p className={cn("flex items-center justify-end gap-1 font-semibold",
                          minutes >= LATE_MINUTES ? "text-destructive" : "text-muted-foreground")}>
                          <Clock className="size-3.5" aria-hidden /> {minutes} min
                        </p>
                        <p className="text-muted-foreground">{serviceModeLabels[order.serviceMode]}</p>
                        <Badge variant="outline" className="mt-1">{order.channel === "kiosk" ? "Totem" : "App"}</Badge>
                      </div>
                    </div>

                    <ul className="space-y-1 border-t pt-2">
                      {order.items.map((item) => (
                        <li key={item.id}>
                          <span className="font-semibold">{item.quantity}×</span> {item.name}
                          {item.optionNames.length > 0 && (
                            <span className="block pl-5 text-sm text-muted-foreground">+ {item.optionNames.join(", ")}</span>
                          )}
                          {item.notes && (
                            <span className="block pl-5 text-sm font-semibold text-primary">Obs.: {item.notes}</span>
                          )}
                        </li>
                      ))}
                    </ul>

                    <Button className="w-full" size="lg" variant={col.status === "ready" ? "secondary" : "default"}
                      onClick={() => advance(order, col.next)}>
                      {col.action}
                    </Button>
                  </article>
                )
              })}
            </section>
          )
        })}
      </main>
    </div>
  )
}