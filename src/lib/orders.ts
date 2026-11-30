import type { Order, OrderStatus, PaymentResponse } from "@/types"

// Pedidos ficam no localStorage para simular o back-end;
// assim a tela da cozinha (outra aba) também enxerga os pedidos.
const STORAGE_KEY = "raizes:orders"

export function loadOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as Order[]
  } catch {
    return []
  }
}

function saveOrders(orders: Order[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  } catch {
    // sem localStorage: o pedido só existe nesta sessão
  }
}

export function getOrder(id: string) {
  return loadOrders().find((o) => o.id === id)
}

export type NewOrder = Omit<Order, "id" | "code" | "status" | "createdAt">

export function createOrder(data: NewOrder): Order {
  const order: Order = {
    ...data,
    id: crypto.randomUUID(),
    code: String(Math.floor(1000 + Math.random() * 9000)),
    status: "awaiting_payment",
    createdAt: new Date().toISOString(),
  }
  saveOrders([order, ...loadOrders()])
  return order
}

export function updateOrderStatus(id: string, status: OrderStatus) {
  saveOrders(loadOrders().map((o) => (o.id === id ? { ...o, status } : o)))
}

export const paymentMethodLabels: Record<Order["paymentMethod"], string> = {
  pix: "Pix",
  credit: "Cartão de crédito",
  debit: "Cartão de débito",
}

export const serviceModeLabels: Record<Order["serviceMode"], string> = {
  takeaway: "Para viagem",
  dine_in: "Comer no local",
}

// Registra o retorno do gateway e atualiza o status do pedido
export function recordPayment(orderId: string, response: PaymentResponse): Order | undefined {
  let updated: Order | undefined
  saveOrders(
    loadOrders().map((o) => {
      if (o.id !== orderId) return o
      updated = {
        ...o,
        payments: [...(o.payments ?? []), response],
        status: response.result === "approved" ? "paid" : o.status,
      }
      return updated
    }),
  )
  return updated
}

// Avisa quando os pedidos mudam em OUTRA aba (ex.: a cozinha avançou o status).
// O evento "storage" do navegador só dispara nas outras abas, não na que salvou.
export function subscribeOrders(onChange: () => void) {
  const handler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onChange()
  }
  window.addEventListener("storage", handler)
  return () => window.removeEventListener("storage", handler)
}

export const orderStatusLabels: Record<Order["status"], string> = {
  awaiting_payment: "Aguardando pagamento",
  paid: "Pedido recebido",
  preparing: "Em preparo",
  ready: "Pronto para retirada",
  completed: "Retirado",
  cancelled: "Cancelado",
}

export function updateOrder(id: string, changes: Partial<Order>) {
  saveOrders(loadOrders().map((o) => (o.id === id ? { ...o, ...changes } : o)))
}