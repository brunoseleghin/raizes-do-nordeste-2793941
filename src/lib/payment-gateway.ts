import type { Order, PaymentResponse, PaymentResult } from "@/types"

// Simula um serviço de pagamento EXTERNO.
// O sistema não processa pagamentos: só solicita e recebe a resposta.
// Num cenário real, aqui entraria a chamada HTTP para a API do provedor.

const messages: Record<PaymentResult, string> = {
  approved: "Pagamento aprovado.",
  declined: "Pagamento recusado pelo emissor. Verifique os dados ou tente outra forma de pagamento.",
  pending: "Aguardando a confirmação do pagamento.",
  error: "Não conseguimos falar com o serviço de pagamento. Nenhum valor foi cobrado.",
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function requestPayment(order: Order, scenario: PaymentResult): Promise<PaymentResponse> {
  // Latência de rede simulada (1,5 a 2,5 s)
  await wait(1500 + Math.random() * 1000)

  // Pix aprovado na primeira chamada volta como pendente: o cliente ainda precisa pagar o QR Code
  const result = scenario === "approved" && order.paymentMethod === "pix" && !order.payments?.length
    ? "pending"
    : scenario

  return {
    transactionId: `tx_${crypto.randomUUID().slice(0, 8)}`,
    result,
    message: messages[result],
    processedAt: new Date().toISOString(),
  }
}