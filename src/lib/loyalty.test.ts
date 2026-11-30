import { beforeEach, describe, expect, it } from "vitest"
import { createOrder, getOrder, recordPayment } from "./orders"
import { awardOrderPoints, redeemReward, rewards } from "./loyalty"
import { loadAccounts } from "./account"
import type { Customer, PaymentResult } from "@/types"

// Cria uma conta direto no armazenamento (sem passar pela tela)
function seedCustomer(loyalty: boolean, points = 0): Customer {
  const customer: Customer = {
    id: crypto.randomUUID(), name: "Ana Souza", email: "ana@teste.com", passwordHash: "x",
    consents: { terms: true, loyalty, marketing: false, updatedAt: new Date().toISOString() },
    points, createdAt: new Date().toISOString(),
  }
  localStorage.setItem("raizes:accounts", JSON.stringify([customer]))
  return customer
}

function paidOrder(customerId: string | undefined, total: number, result: PaymentResult = "approved") {
  const order = createOrder({
    storeId: "s1", channel: "app", customerName: "Ana", customerId,
    serviceMode: "takeaway", paymentMethod: "credit", items: [], total,
  })
  recordPayment(order.id, { transactionId: "tx_1", result, message: "", processedAt: new Date().toISOString() })
  return order.id
}

const points = (id: string) => loadAccounts().find((c) => c.id === id)!.points

describe("pedido × pagamento", () => {
  beforeEach(() => localStorage.clear())

  it("pedido nasce aguardando pagamento", () => {
    const order = createOrder({
      storeId: "s1", channel: "app", customerName: "Ana",
      serviceMode: "takeaway", paymentMethod: "pix", items: [], total: 1000,
    })
    expect(order.status).toBe("awaiting_payment")
    expect(order.code).toMatch(/^\d{4}$/)
  })

  it("aprovação muda para pago e registra a tentativa (auditoria)", () => {
    const id = paidOrder(undefined, 1000)
    expect(getOrder(id)?.status).toBe("paid")
    expect(getOrder(id)?.payments).toHaveLength(1)
  })

  it("recusa mantém o pedido aguardando pagamento", () => {
    const id = paidOrder(undefined, 1000, "declined")
    expect(getOrder(id)?.status).toBe("awaiting_payment")
  })
})

describe("Xodó (fidelidade)", () => {
  beforeEach(() => localStorage.clear())

  it("credita 1 ponto por real pago para quem consentiu", () => {
    const c = seedCustomer(true)
    expect(awardOrderPoints(paidOrder(c.id, 4590))).toBe(45)
    expect(points(c.id)).toBe(45)
  })

  it("não credita o mesmo pedido duas vezes", () => {
    const c = seedCustomer(true)
    const id = paidOrder(c.id, 4590)
    awardOrderPoints(id)
    expect(awardOrderPoints(id)).toBe(0)
    expect(points(c.id)).toBe(45)
  })

  it("sem consentimento não pontua (LGPD)", () => {
    const c = seedCustomer(false)
    expect(awardOrderPoints(paidOrder(c.id, 4590))).toBe(0)
    expect(points(c.id)).toBe(0)
  })

  it("pedido não pago não pontua", () => {
    const c = seedCustomer(true)
    expect(awardOrderPoints(paidOrder(c.id, 4590, "declined"))).toBe(0)
  })

  it("resgate desconta os pontos e gera cupom; saldo insuficiente é recusado", () => {
    const cheapest = rewards[0]
    const poor = seedCustomer(true, cheapest.cost - 1)
    expect(redeemReward(poor, cheapest)).toBe("insufficient")

    const rich = seedCustomer(true, cheapest.cost + 10)
    const voucher = redeemReward(rich, cheapest)
    expect(voucher).not.toBe("insufficient")
    expect(points(rich.id)).toBe(10)
  })
})