import { useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { Cookie, Download, Mail, ShieldCheck, Trash2, UserRound } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { saveCookieConsent } from "@/lib/cookie-consent"
import { deleteCustomer, exportCustomerData, updateCustomer } from "@/lib/account"
import { useCookieConsent } from "@/hooks/useCookieConsent"
import { useAccount } from "@/hooks/useAccount"
import type { Consents } from "@/types"

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso))

function Section({ icon: Icon, title, children }: { icon: typeof Cookie; title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl border bg-card p-5" aria-labelledby={`sec-${title}`}>
      <h2 id={`sec-${title}`} className="flex items-center gap-2 text-lg font-semibold">
        <Icon className="size-5 text-secondary" aria-hidden /> {title}
      </h2>
      {children}
    </section>
  )
}

// Interruptor acessível (checkbox nativo com papel de switch)
function Toggle({ id, label, description, checked, onChange }: {
  id: string; label: string; description: string; checked: boolean; onChange: (value: boolean) => void
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4">
      <span>
        <span className="font-medium">{label}</span>
        <span id={`${id}-desc`} className="block text-sm text-muted-foreground">{description}</span>
      </span>
      <input id={id} type="checkbox" role="switch" checked={checked} aria-describedby={`${id}-desc`}
        onChange={(e) => onChange(e.target.checked)}
        className="relative mt-1 h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-muted-foreground/30 transition-colors
          before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow before:transition-transform
          checked:bg-secondary checked:before:translate-x-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
    </label>
  )
}

export default function PrivacyPage() {
  const cookie = useCookieConsent()
  const customer = useAccount()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const changeConsent = (key: keyof Omit<Consents, "terms" | "updatedAt">, value: boolean) => {
    if (!customer) return
    updateCustomer(customer.id, {
      consents: { ...customer.consents, [key]: value, updatedAt: new Date().toISOString() },
      // Revogar o Xodó encerra o tratamento: os pontos deixam de existir
      ...(key === "loyalty" && !value ? { points: 0 } : {}),
    })
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 pb-8">
      <div>
        <h1 className="font-display text-3xl">Central de Privacidade</h1>
        <p className="text-muted-foreground">Veja e controle como a Raízes do Nordeste usa seus dados.</p>
      </div>

      <Section icon={ShieldCheck} title="Como usamos seus dados">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li><strong>Pedido:</strong> só o primeiro nome, para chamar no balcão. No totem, nem isso.</li>
          <li><strong>Conta:</strong> nome, e-mail e senha (guardada de forma cifrada). O celular é opcional.</li>
          <li><strong>Xodó:</strong> histórico de pedidos para somar pontos, apenas se você permitir.</li>
          <li><strong>Pagamento:</strong> feito por um serviço parceiro. Não armazenamos dados de cartão.</li>
        </ul>
        <p className="text-sm text-muted-foreground">
          Seus direitos (LGPD, art. 18): acessar, corrigir, levar e apagar seus dados, e retirar o consentimento quando quiser.
        </p>
      </Section>

      <Section icon={Cookie} title="Cookies e armazenamento">
        <Toggle id="essential" label="Essenciais" checked onChange={() => {}}
          description="Lembram a unidade, a sacola e os pedidos. Sem eles o app não funciona, por isso ficam sempre ativos." />
        <Toggle id="analytics" label="Análise de uso" checked={cookie?.analytics ?? false}
          onChange={(value) => saveCookieConsent(value)}
          description="Ajudariam a entender como o app é usado para melhorá-lo." />
        <p className="text-xs text-muted-foreground">
          {cookie ? `Última escolha em ${formatDate(cookie.decidedAt)}.` : "Você ainda não fez uma escolha."}
        </p>
      </Section>

      {customer ? (
        <>
          <Section icon={UserRound} title="Seus dados">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Nome</dt><dd>{customer.name}</dd>
              <dt className="text-muted-foreground">E-mail</dt><dd>{customer.email}</dd>
              <dt className="text-muted-foreground">Celular</dt><dd>{customer.phone ?? "Não informado"}</dd>
              <dt className="text-muted-foreground">Pontos Xodó</dt><dd>{customer.points}</dd>
              <dt className="text-muted-foreground">Conta criada</dt><dd>{formatDate(customer.createdAt)}</dd>
            </dl>
            <Button variant="outline" className="gap-2 rounded-full" onClick={() => exportCustomerData(customer)}>
              <Download className="size-4" aria-hidden /> Baixar meus dados (JSON)
            </Button>
          </Section>

          <Section icon={ShieldCheck} title="Seus consentimentos">
            <Toggle id="loyalty" label="Programa Xodó" checked={customer.consents.loyalty}
              onChange={(value) => changeConsent("loyalty", value)}
              description="Guardar o histórico de pedidos para somar pontos. Ao desligar, seus pontos são zerados." />
            <Toggle id="marketing" label="Ofertas por e-mail" checked={customer.consents.marketing}
              onChange={(value) => changeConsent("marketing", value)}
              description="Receber promoções e novidades." />
            <p className="text-xs text-muted-foreground">Atualizado em {formatDate(customer.consents.updatedAt)}.</p>
          </Section>

          <section className="space-y-3 rounded-xl border border-destructive/40 p-5" aria-labelledby="delete-title">
            <h2 id="delete-title" className="flex items-center gap-2 text-lg font-semibold text-destructive">
              <Trash2 className="size-5" aria-hidden /> Apagar conta
            </h2>
            <p className="text-sm text-muted-foreground">
              Remove seus dados pessoais e seus pontos. Essa ação não pode ser desfeita.
            </p>
            {confirmDelete ? (
              <div role="alert" className="space-y-3">
                <p className="text-sm font-semibold">Tem certeza? Sua conta será apagada agora.</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancelar</Button>
                  <Button variant="destructive" onClick={() => deleteCustomer(customer.id)}>Sim, apagar</Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" className="border-destructive/40 text-destructive" onClick={() => setConfirmDelete(true)}>
                Apagar minha conta
              </Button>
            )}
          </section>
        </>
      ) : (
        <Section icon={UserRound} title="Sua conta">
          <p className="text-sm text-muted-foreground">
            Entre na sua conta para ver seus dados, mudar seus consentimentos, baixar ou apagar seus dados.
          </p>
          <Link to="/cadastro" className={cn(buttonVariants(), "rounded-full px-6")}>Entrar ou criar conta</Link>
        </Section>
      )}

      <Section icon={Mail} title="Encarregado de dados (DPO)">
        <p className="text-sm">
          Dúvidas ou pedidos sobre seus dados:{" "}
          <a href="mailto:privacidade@raizesdonordeste.com.br" className="text-primary underline underline-offset-4">
            privacidade@raizesdonordeste.com.br
          </a>
        </p>
      </Section>
    </div>
  )
}