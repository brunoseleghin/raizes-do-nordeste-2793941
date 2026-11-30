import { useCallback, useEffect, useRef, useState } from "react"
import { Link, Navigate, useSearchParams } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useSelectedStore } from "@/context/useSelectedStore"
import { currentDayPart, dayPartLabels, dayParts, getStoreMenu, toMonthDay } from "@/lib/menu"
import ProductCard from "@/components/menu/ProductCard"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function MenuPage() {
  const { store } = useSelectedStore()
  const [params] = useSearchParams()

  // Esmaece a borda direita só enquanto ainda há abas escondidas para rolar
  const tabsRef = useRef<HTMLDivElement>(null)
  const [moreTabs, setMoreTabs] = useState(false)

  const updateTabsFade = useCallback(() => {
    const el = tabsRef.current
    if (!el) return
    setMoreTabs(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  // Recalcula ao abrir a tela e quando o tamanho muda (ex.: girar o celular)
  useEffect(() => {
    const el = tabsRef.current
    if (!el) return
    const observer = new ResizeObserver(updateTabsFade)
    observer.observe(el)
    return () => observer.disconnect()
  }, [updateTabsFade])

  // Sem unidade escolhida não há cardápio: volta para a seleção (RN01)
  // (sempre DEPOIS de todos os hooks)
  if (!store) return <Navigate to="/" replace />

  // Para demonstração e testes: /cardapio?data=06-15 simula o dia 15/06 (CT06)
  const simulated = params.get("data")
  const isSimulated = !!simulated && /^\d{2}-\d{2}$/.test(simulated)
  const monthDay = isSimulated ? simulated : toMonthDay(new Date())
  const menu = getStoreMenu(store, monthDay)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-sm text-muted-foreground">Pedindo em</p>
          <h1 className="text-2xl font-semibold">{store.name}</h1>
        </div>
        <Link to="/" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Trocar unidade
        </Link>
      </div>

      {isSimulated && (
        <p role="status" className="rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">
          Data simulada para teste: {monthDay.split("-").reverse().join("/")}
        </p>
      )}

      <Tabs defaultValue={currentDayPart()}>
        <TabsList
          ref={tabsRef}
          onScroll={updateTabsFade}
          className={cn(
            "no-scrollbar w-full justify-start overflow-x-auto overflow-y-hidden",
            moreTabs && "[mask-image:linear-gradient(to_right,black_85%,transparent)]",
          )}
        >
          {dayParts.map((part) => (
            <TabsTrigger key={part} value={part} className="shrink-0">
              {dayPartLabels[part]}
            </TabsTrigger>
          ))}
        </TabsList>

        {dayParts.map((part) => {
          // disponíveis primeiro, indisponíveis no fim da lista
          const items = menu
            .filter((item) => item.product.dayPart === part)
            .sort((a, b) => Number(b.availability === "available") - Number(a.availability === "available"))

          return (
            <TabsContent key={part} value={part} className="mt-4">
              {items.length === 0 ? (
                <p className="text-muted-foreground">Nenhum item nesta categoria nesta unidade.</p>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <li key={item.product.id}>
                      <ProductCard item={item} />
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
          )
        })}
      </Tabs>
    </div>
  )
}