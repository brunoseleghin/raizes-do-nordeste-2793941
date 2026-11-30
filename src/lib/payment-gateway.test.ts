import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { requestPayment } from "./payment-gateway"
import type { Order, PaymentResult } from "@/types"

const order = (changes: Partial<Order> = {}): Order => ({
  id: "o1", code: "1234", storeId: "s1", channel: "app", customerName: "Ana",
  serviceMode: "takeaway", paymentMethod: "credit", items: [], total: 1890,
  status: "awaiting_payment", createdAt: new Date().toISOString(), ...changes,
})

// Pula a latência simulada da rede
async function pay(o: Order, scenario: PaymentResult) {
  const promise = requestPayment(o, scenario)
  await vi.runAllTimersAsync()
  return promise
}

describe("gateway de pagamento simulado", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("cartão aprovado retorna approved com id de transação", async () => {
    const res = await pay(order(), "approved")
    expect(res.result).toBe("approved")
    expect(res.transactionId).toMatch(/^tx_/)
  })

  it("Pix na primeira tentativa fica pendente (aguardando o QR Code)", async () => {
    expect((await pay(order({ paymentMethod: "pix" }), "approved")).result).toBe("pending")
  })

  it("Pix confirmado depois de pendente é aprovado", async () => {
    const pending = await pay(order({ paymentMethod: "pix" }), "approved")
    const res = await pay(order({ paymentMethod: "pix", payments: [pending] }), "approved")
    expect(res.result).toBe("approved")
  })

  it("recusa e falha trazem mensagem para o cliente", async () => {
    expect((await pay(order(), "declined")).message).toMatch(/recusado/i)
    expect((await pay(order(), "error")).message).toMatch(/nenhum valor foi cobrado/i)
  })
})