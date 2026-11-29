import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ChevronRight, Receipt } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { stores } from "@/data/stores"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import { loadOrders, orderStatusLabels, subscribeOrders } from "@/lib/orders"
import type { OrderStatus } from "@/types"

// Cor do selo de status
const statusClass: Record<OrderStatus, string> = {
  awaiting_payment: "bg-accent text-accent-foreground",
  paid: "bg-secondary/15 text-secondary",
  preparing: "bg-secondary/15 text-secondary",
  ready: "bg-secondary text-secondary-foreground",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/10 text-destructive",
}

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso))

export default function OrdersPage() {
  const [orders, setOrders] = useState(loadOrders)

  // Atualiza a lista quando a cozinha muda algum status em outra aba
  useEffect(() => subscribeOrders(() => setOrders(loadOrders())), [])

  if (orders.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <Receipt className="size-12 text-muted-foreground" aria-hidden />
        <h1 className="font-display text-2xl">Nenhum pedido ainda</h1>
        <p className="text-muted-foreground">Quando você fizer um pedido, ele aparece aqui.</p>
        <Link to="/cardapio" className={cn(buttonVariants(), "rounded-full px-6")}>
          Ver cardápio
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl space-y-4 pb-8">
      <div>
        <h1 className="font-display text-3xl">Pedidos</h1>
        <p className="text-sm text-muted-foreground">Pedidos feitos neste aparelho.</p>
      </div>

      <ul className="space-y-3">
        {orders.map((order) => {
          const store = stores.find((s) => s.id === order.storeId)
          const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0)
          return (
            <li key={order.id}>
              <Link
                to={`/pedido/${order.id}`}
                className="flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg">#{order.code}</span>
                    <Badge className={cn("border-0", statusClass[order.status])}>
                      {orderStatusLabels[order.status]}
                    </Badge>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {store?.name ?? "—"} · {formatDate(order.createdAt)}
                  </p>
                  <p className="text-sm">
                    {itemCount} {itemCount === 1 ? "item" : "itens"} ·{" "}
                    <span className="font-semibold">{formatPrice(order.total)}</span>
                  </p>
                </div>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}