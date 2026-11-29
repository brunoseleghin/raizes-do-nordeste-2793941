import { Link } from "react-router-dom"
import { Cookie } from "lucide-react"
import { Button } from "@/components/ui/button"
import { saveCookieConsent } from "@/lib/cookie-consent"
import { useCookieConsent } from "@/hooks/useCookieConsent"

export default function CookieBanner() {
  const consent = useCookieConsent()
  if (consent) return null // já escolheu: não mostra de novo

  return (
    <section
      role="region"
      aria-labelledby="cookie-title"
      className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-2xl rounded-2xl border bg-card p-5 shadow-xl md:bottom-6"
    >
      <div className="flex gap-3">
        <Cookie className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden />
        <div className="space-y-3">
          <h2 id="cookie-title" className="font-semibold">Sua privacidade</h2>
          <p className="text-sm text-muted-foreground">
            Usamos armazenamento <strong className="text-foreground">essencial</strong> para lembrar a unidade
            escolhida, sua sacola e seus pedidos. Com sua permissão, também usaríamos dados de{" "}
            <strong className="text-foreground">análise de uso</strong> para melhorar o app. Você pode mudar isso
            quando quiser na{" "}
            <Link to="/privacidade" className="text-primary underline underline-offset-4">Central de Privacidade</Link>.
          </p>
          {/* Recusar tão fácil quanto aceitar: mesmo tamanho e mesmo destaque */}
          <div className="grid gap-2 sm:grid-cols-2">
            <Button variant="outline" className="rounded-full" onClick={() => saveCookieConsent(false)}>
              Só os essenciais
            </Button>
            <Button className="rounded-full" onClick={() => saveCookieConsent(true)}>
              Aceitar todos
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}