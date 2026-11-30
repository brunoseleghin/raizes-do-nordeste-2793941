import type { Customer, Reward, Voucher } from "@/types"
import { loadAccounts, updateCustomer } from "@/lib/account"
import { getOrder, updateOrder } from "@/lib/orders"

// 1 ponto a cada R$ 1,00 pago (valores em centavos)
export const pointsFor = (totalCents: number) => Math.floor(totalCents / 100)

export const rewards: Reward[] = [
  { id: "cafe", title: "Café coado", description: "Um café coado na hora, por nossa conta.", cost: 50 },
  { id: "bolo-rolo", title: "Fatia de bolo de rolo", description: "A fatia tradicional de goiabada.", cost: 120 },
  { id: "tapioca", title: "Tapioca à escolha", description: "Qualquer tapioca do cardápio.", cost: 200 },
  { id: "desconto", title: "R$ 25 de desconto", description: "Vale em qualquer pedido acima de R$ 40.", cost: 300 },
]

// Credita os pontos de um pedido pago, se o cliente consentiu no Xodó.
// Retorna quantos pontos foram creditados (0 se nenhum).
export function awardOrderPoints(orderId: string): number {
  const order = getOrder(orderId)
  if (!order?.customerId || order.status !== "paid" || order.pointsEarned) return 0

  const customer = loadAccounts().find((c) => c.id === order.customerId)
  if (!customer?.consents.loyalty) return 0

  const points = pointsFor(order.total)
  updateCustomer(customer.id, { points: customer.points + points })
  updateOrder(order.id, { pointsEarned: points })
  return points
}

const voucherCode = () =>
  "XD-" + Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("")

export function redeemReward(customer: Customer, reward: Reward): Voucher | "insufficient" {
  if (customer.points < reward.cost) return "insufficient"
  const voucher: Voucher = {
    id: crypto.randomUUID(),
    code: voucherCode(),
    rewardId: reward.id,
    title: reward.title,
    createdAt: new Date().toISOString(),
  }
  updateCustomer(customer.id, {
    points: customer.points - reward.cost,
    vouchers: [voucher, ...(customer.vouchers ?? [])],
  })
  return voucher
}