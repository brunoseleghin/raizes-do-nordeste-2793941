import { Suspense } from "react"
import { Link, NavLink, Outlet, useLocation } from "react-router-dom"
import { Heart, Receipt, ShoppingBag, User, UtensilsCrossed } from "lucide-react"
import Logo from "@/components/brand/Logo"
import CordelStripe from "@/components/brand/CordelStripe"
import { buttonVariants } from "@/components/ui/button"
import CookieBanner from "@/components/privacy/CookieBanner"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import PageLoading from "./PageLoading"
import { useCart } from "@/context/useCart"

// Navegação principal: barra inferior no celular, links no topo a partir do tablet
const navItems = [
  { to: "/cardapio", label: "Cardápio", icon: UtensilsCrossed },
  { to: "/pedidos", label: "Pedidos", icon: Receipt },
  { to: "/fidelidade", label: "Xodó", icon: Heart },
  { to: "/privacidade", label: "Conta", icon: User },
]

export default function AppLayout() {
  const { pathname } = useLocation()
  // A tela inicial tem uma faixa de destaque que ocupa a largura toda,
  // então ela controla o próprio container; as demais telas usam o padrão.
  const isHome = pathname === "/"

  // Provisório: o contador real vem do contexto da sacola (commit da sacola)
  const { count: cartCount } = useCart()

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-10 bg-background">
        <CordelStripe />
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:h-20">
          <Link to="/" className="flex items-center gap-3" aria-label="Raízes do Nordeste, página inicial">
            <Logo className="size-11 md:size-14" />
            <span className="hidden leading-none sm:block">
              <span className="block font-display text-2xl text-primary">Raízes</span>
              <span className="mt-1 block text-[11px] font-semibold tracking-[0.3em]">DO NORDESTE</span>
            </span>
          </Link>

          <div className="flex items-center gap-6">
            <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
              {navItems.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    isActive ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            <Link to="/carrinho" className={cn(buttonVariants(), "gap-2 rounded-full px-4")}>
              <ShoppingBag className="size-4" aria-hidden="true" />
              Sacola
              {cartCount > 0 && (
                <Badge className="bg-primary-foreground text-primary">{cartCount}</Badge>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* pb-24 no celular para o conteúdo não ficar atrás da barra inferior */}
      <main className={cn("w-full flex-1 pb-24 md:pb-8", !isHome && "mx-auto max-w-6xl px-4 py-6")}>
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </main>

      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 border-t bg-background md:hidden">
        <ul className="grid grid-cols-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex h-16 flex-col items-center justify-center gap-1 text-xs ${
                    isActive ? "font-semibold text-primary" : "text-muted-foreground"
                  }`
                }
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <CookieBanner />
    </div>
  )
}