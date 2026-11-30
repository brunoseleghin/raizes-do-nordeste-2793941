import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { CheckCircle2, Clock, Loader2, QrCode, WifiOff, XCircle } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getOrder, paymentMethodLabels, recordPayment, updateOrderStatus } from "@/lib/orders"
import { requestPayment } from "@/lib/payment-gateway"
import { awardOrderPoints } from "@/lib/loyalty"
import type { Order, PaymentResponse, PaymentResult } from "@/types"


const scenarios: { value: PaymentResult; label: string }[] = [
  { value: "approved", label: "Aprovar" },
  { value: "declined", label: "Recusar" },
  { value: "error", label: "Falha de comunicação" },
]

export default function PaymentPage() {
  const { orderId = "" } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | undefined>(() => getOrder(orderId))
  const [processing, setProcessing] = useState(false)
  const [response, setResponse] = useState<PaymentResponse | null>(null)
  const [scenario, setScenario] = useState<PaymentResult>("approved")

  if (!order) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Pedido não encontrado.</p>
        <Link to="/" className="mt-4 inline-block text-primary underline">Voltar ao início</Link>
      </div>
    )
  }

  // Envia a solicitação ao gateway e registra o retorno no pedido
  const pay = async (chosen: PaymentResult) => {
    setProcessing(true)
    setResponse(null)
    const res = await requestPayment(order, chosen)
    recordPayment(order.id, res)
    if (res.result === "approved") awardOrderPoints(order.id)
    setOrder(getOrder(order.id))
    setResponse(res)
    setProcessing(false)
  }

  const cancel = () => {
    updateOrderStatus(order.id, "cancelled")
    navigate("/", { replace: true })
  }

  const approved = order.status === "paid" || response?.result === "approved"

  return (
    <div className="mx-auto max-w-md space-y-6 py-4">
      <div className="text-center">
        <p className="text-sm text-muted-foreground">Pedido #{order.code}</p>
        <h1 className="font-display text-3xl">Pagamento</h1>
        <p className="mt-1 text-lg font-semibold text-primary">{formatPrice(order.total)}</p>
        <p className="text-sm text-muted-foreground">{paymentMethodLabels[order.paymentMethod]}</p>
      </div>

      {/* Área de status: aria-live anuncia cada mudança ao leitor de tela */}
      <div aria-live="polite" className="rounded-xl border bg-card p-6 text-center">
        {processing && (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
            <p className="font-semibold">Processando pagamento…</p>
            <p className="text-sm text-muted-foreground">Comunicando com o serviço de pagamento. Não feche esta tela.</p>
          </div>
        )}

        {!processing && approved && (
          <div className="flex flex-col items-center gap-3">
            <CheckCircle2 className="size-12 text-secondary" aria-hidden />
            <p className="text-lg font-semibold">Pagamento aprovado!</p>
            <p className="text-sm text-muted-foreground">Seu pedido já foi enviado para a cozinha.</p>
            {!!order.pointsEarned && (
              <p className="rounded-full bg-accent/50 px-4 py-1 text-sm font-semibold">
                + {order.pointsEarned} pontos no Xodó
              </p>
            )}
            <Link to={`/pedido/${order.id}`} className={cn(buttonVariants({ size: "lg" }), "mt-2 w-full rounded-full")}>
              Acompanhar pedido
            </Link>
          </div>
        )}

        {!processing && !approved && response?.result === "pending" && (
          <div className="flex flex-col items-center gap-3">
            <Clock className="size-10 text-accent-foreground" aria-hidden />
            <p className="font-semibold">Pague com o Pix para confirmar</p>
            <div className="rounded-lg border-2 border-dashed p-4">
              <QrCode className="size-32" aria-label="QR Code Pix (simulado)" />
            </div>
            <p className="text-xs text-muted-foreground">Código copia e cola: 00020126…{response.transactionId}</p>
            <Button className="w-full rounded-full" onClick={() => pay("approved")}>Já paguei</Button>
          </div>
        )}

        {!processing && !approved && response && (response.result === "declined" || response.result === "error") && (
          <div className="flex flex-col items-center gap-3">
            {response.result === "declined"
              ? <XCircle className="size-10 text-destructive" aria-hidden />
              : <WifiOff className="size-10 text-muted-foreground" aria-hidden />}
            <p role="alert" className="font-semibold">
              {response.result === "declined" ? "Pagamento recusado" : "Falha na comunicação"}
            </p>
            <p className="text-sm text-muted-foreground">{response.message}</p>
            <Button className="w-full rounded-full" onClick={() => pay(scenario)}>Tentar novamente</Button>
            <Button variant="ghost" className="w-full" onClick={cancel}>Cancelar pedido</Button>
          </div>
        )}

        {!processing && !approved && !response && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Você será direcionado ao serviço de pagamento parceiro. A Raízes do Nordeste não armazena dados de cartão.
            </p>
            <Button size="lg" className="w-full rounded-full" onClick={() => pay(scenario)}>
              Pagar {formatPrice(order.total)}
            </Button>
          </div>
        )}
      </div>

      {/* Painel de demonstração: escolhe a resposta do gateway simulado */}
      {!approved && (
        <fieldset className="rounded-xl border border-dashed p-4">
          <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Simulação do gateway (demonstração)
          </legend>
          <div className="flex flex-wrap gap-2">
            {scenarios.map((s) => (
              <label key={s.value} className="flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="radio" name="scenario" className="accent-[var(--primary)]"
                  checked={scenario === s.value} onChange={() => setScenario(s.value)} disabled={processing} />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  )
}