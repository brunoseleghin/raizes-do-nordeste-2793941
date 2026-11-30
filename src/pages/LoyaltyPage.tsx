import { useState } from "react"
import { Link } from "react-router-dom"
import { Gift, Heart, Ticket } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { updateCustomer } from "@/lib/account"
import { redeemReward, rewards } from "@/lib/loyalty"
import { useAccount } from "@/hooks/useAccount"
import type { Voucher } from "@/types"

const formatDate = (iso: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(new Date(iso))

export default function LoyaltyPage() {
  const customer = useAccount()
  const [justRedeemed, setJustRedeemed] = useState<Voucher | null>(null)

  const intro = (
    <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
      <Heart className="size-8" aria-hidden />
      <h1 className="mt-2 font-display text-4xl">Xodó</h1>
      <p className="mt-1 opacity-90">O programa de fidelidade da Raízes do Nordeste. A cada R$ 1 em pedidos, 1 ponto.</p>
    </div>
  )

  // Sem conta
  if (!customer) {
    return (
      <div className="mx-auto max-w-xl space-y-6 pb-8">
        {intro}
        <p className="text-muted-foreground">Crie sua conta e participe do Xodó para juntar pontos e trocar por delícias.</p>
        <Link to="/cadastro" className={cn(buttonVariants({ size: "lg" }), "w-full rounded-full")}>Entrar ou criar conta</Link>
      </div>
    )
  }

  // Com conta, mas sem consentimento: participar é uma ação explícita
  if (!customer.consents.loyalty) {
    return (
      <div className="mx-auto max-w-xl space-y-6 pb-8">
        {intro}
        <div className="space-y-3 rounded-xl border bg-card p-5">
          <p>Para participar, guardamos o histórico dos seus pedidos e calculamos seus pontos.</p>
          <p className="text-sm text-muted-foreground">Você pode sair quando quiser na Central de Privacidade.</p>
          <Button size="lg" className="w-full rounded-full"
            onClick={() => updateCustomer(customer.id, {
              consents: { ...customer.consents, loyalty: true, updatedAt: new Date().toISOString() },
            })}>
            Quero participar do Xodó
          </Button>
        </div>
      </div>
    )
  }

  const next = rewards.find((r) => r.cost > customer.points)
  const progress = next ? Math.round((customer.points / next.cost) * 100) : 100

  return (
    <div className="mx-auto max-w-xl space-y-6 pb-8">
      {/* Saldo */}
      <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
        <p className="text-sm opacity-80">Seu saldo no Xodó</p>
        <p className="font-display text-5xl" aria-live="polite">{customer.points} <span className="text-2xl">pontos</span></p>
        {next && (
          <div className="mt-4 space-y-1">
            <div className="h-2 overflow-hidden rounded-full bg-primary-foreground/20" role="progressbar"
              aria-valuemin={0} aria-valuemax={next.cost} aria-valuenow={customer.points} aria-label={`Progresso até ${next.title}`}>
              <div className="h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-sm opacity-90">Faltam {next.cost - customer.points} pontos para: {next.title}</p>
          </div>
        )}
      </div>

      {justRedeemed && (
        <div role="status" className="rounded-xl border-2 border-dashed border-secondary bg-secondary/10 p-4 text-center">
          <p className="font-semibold">Troca feita! Mostre este código no balcão:</p>
          <p className="font-display text-3xl tracking-widest text-secondary">{justRedeemed.code}</p>
        </div>
      )}

      {/* Recompensas */}
      <section className="space-y-3" aria-labelledby="rewards-title">
        <h2 id="rewards-title" className="flex items-center gap-2 text-lg font-semibold">
          <Gift className="size-5 text-primary" aria-hidden /> Recompensas
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {rewards.map((reward) => {
            const enough = customer.points >= reward.cost
            return (
              <li key={reward.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
                <p className="font-semibold">{reward.title}</p>
                <p className="flex-1 text-sm text-muted-foreground">{reward.description}</p>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-primary">{reward.cost} pts</span>
                  <Button size="sm" className="rounded-full" disabled={!enough}
                    onClick={() => {
                      const voucher = redeemReward(customer, reward)
                      if (voucher !== "insufficient") setJustRedeemed(voucher)
                    }}>
                    {enough ? "Trocar" : `Faltam ${reward.cost - customer.points}`}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Cupons */}
      {!!customer.vouchers?.length && (
        <section className="space-y-3" aria-labelledby="vouchers-title">
          <h2 id="vouchers-title" className="flex items-center gap-2 text-lg font-semibold">
            <Ticket className="size-5 text-secondary" aria-hidden /> Seus cupons
          </h2>
          <ul className="space-y-2">
            {customer.vouchers.map((v) => (
              <li key={v.id} className="flex items-center justify-between rounded-xl border bg-card p-3">
                <span>
                  <span className="font-semibold">{v.title}</span>
                  <span className="block text-xs text-muted-foreground">Resgatado em {formatDate(v.createdAt)}</span>
                </span>
                <span className="font-mono font-semibold tracking-wider">{v.code}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-2 rounded-xl border bg-card p-4 text-sm" aria-labelledby="how-title">
        <h2 id="how-title" className="font-semibold">Como funciona</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li>1 ponto a cada R$ 1,00, creditado quando o pagamento é aprovado.</li>
          <li>Pedidos feitos no app com a conta conectada.</li>
          <li>Troque os pontos por recompensas e apresente o código no balcão.</li>
        </ul>
      </section>
    </div>
  )
}