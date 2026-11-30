import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Clock, LocateFixed, MapPin } from "lucide-react"
import { stores } from "@/data/stores"
import { distanceKm, formatKm, isOpenNow, matchesSearch, openingLabel } from "@/lib/stores"
import { useSelectedStore } from "@/context/useSelectedStore"
import SunRays from "@/components/brand/SunRays"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type LocationStatus = "idle" | "loading" | "granted" | "denied"

const locationMessages: Record<LocationStatus, string> = {
  idle: "Sua localização serve só para achar a loja mais próxima e não fica salva.",
  loading: "Buscando sua localização…",
  granted: "Pronto: as unidades estão em ordem de distância.",
  denied: "Não conseguimos sua localização. Busque pelo bairro ou cidade.",
}

export default function StoreSelectPage() {
  const [query, setQuery] = useState("")
  const [location, setLocation] = useState<LocationStatus>("idle")
  // Posição do usuário: só na memória desta tela, não é enviada nem salva (LGPD)
  const [position, setPosition] = useState<{ latitude: number; longitude: number } | null>(null)
  const { setStoreId } = useSelectedStore()
  const navigate = useNavigate()

  // Distância real quando há localização; sem ela, a distância de exemplo do cadastro.
  // Abertas primeiro; depois, da mais próxima para a mais distante
  const visibleStores = useMemo(
    () =>
      stores
        .filter((store) => matchesSearch(store, query))
        .map((store) => ({
          store,
          km: position ? distanceKm(position, store) : store.distanceKm,
        }))
        .sort(
          (a, b) =>
            Number(isOpenNow(b.store)) - Number(isOpenNow(a.store)) || a.km - b.km,
        ),
    [query, position],
  )

  function handleUseLocation() {
    if (!("geolocation" in navigator)) {
      setLocation("denied")
      return
    }
    setLocation("loading")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ latitude: pos.coords.latitude, longitude: pos.coords.longitude })
        setLocation("granted")
      },
      () => {
        setPosition(null)
        setLocation("denied")
      },
      { timeout: 10000 },
    )
  }

  function chooseStore(id: string) {
    setStoreId(id)
    navigate("/cardapio")
  }

  return (
    <>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <SunRays className="pointer-events-none absolute -right-24 top-1/2 size-[420px] -translate-y-1/2 text-accent opacity-20" />
        <div className="relative mx-auto max-w-6xl px-4 py-8 md:py-12">
          <h1 className="font-display text-3xl md:text-4xl">Onde você vai pedir hoje?</h1>
          <p className="mt-2 max-w-prose opacity-90">
            Cuscuz, tapioca e café passado na hora, do jeito de casa.
          </p>

          <form role="search" className="mt-5 flex max-w-xl flex-col gap-2 sm:flex-row" onSubmit={(e) => e.preventDefault()}>
            <Label htmlFor="store-search" className="sr-only">
              Buscar unidade por bairro ou cidade
            </Label>
            <Input
              id="store-search"
              type="search"
              placeholder="Bairro ou cidade"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-11 rounded-full bg-background px-4 text-foreground"
            />
            <Button
              type="button"
              onClick={handleUseLocation}
              disabled={location === "loading"}
              className="h-11 gap-2 rounded-full bg-accent px-5 text-accent-foreground hover:bg-accent/90"
            >
              <LocateFixed className="size-4" aria-hidden="true" />
              Usar localização
            </Button>
          </form>

          <p className="mt-3 text-sm opacity-90" aria-live="polite">
            {locationMessages[location]}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6" aria-labelledby="stores-title">
        <h2 id="stores-title" className="mb-4 text-lg font-semibold">
          Unidades perto de você
        </h2>

        {visibleStores.length === 0 ? (
          <p className="text-muted-foreground">Nenhuma unidade encontrada para “{query}”.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleStores.map(({ store, km }) => {
              const open = isOpenNow(store)
              return (
                <li key={store.id}>
                  <Card className={cn("h-full", !open && "opacity-70")}>
                    <CardHeader>
                      <CardTitle>{store.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {store.address} · {formatKm(km)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      <Badge variant={store.format === "full" ? "secondary" : "outline"}>
                        {store.format === "full" ? "Cozinha completa" : "Cozinha reduzida: cardápio menor"}
                      </Badge>
                      <Badge variant="outline" className="gap-1">
                        <Clock className="size-3" aria-hidden="true" />
                        {openingLabel(store, open)}
                      </Badge>
                    </CardContent>
                    <CardFooter className="mt-auto">
                      <Button className="w-full" disabled={!open} onClick={() => chooseStore(store.id)}>
                        {open ? "Pedir nesta unidade" : "Fechada agora"}
                      </Button>
                    </CardFooter>
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}