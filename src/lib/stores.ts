import type { Store } from "@/types"

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

// Considera o horário local de quem está usando o app
export function isOpenNow(store: Store, now: Date = new Date()): boolean {
  const minutes = now.getHours() * 60 + now.getMinutes()
  return minutes >= toMinutes(store.opensAt) && minutes < toMinutes(store.closesAt)
}

export function openingLabel(store: Store, open: boolean): string {
  if (store.opensAt === "00:00" && store.closesAt === "24:00") return "Aberta 24 horas"
  return open ? `Aberta até ${store.closesAt}` : `Fechada agora · abre às ${store.opensAt}`
}

// Ignora acentos e maiúsculas: "sao" encontra "São"
const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()

export function matchesSearch(store: Store, query: string): boolean {
  const q = normalize(query)
  if (!q) return true
  return [store.name, store.district, store.city].some((field) => normalize(field).includes(q))
}

export const formatKm = (km: number) => `${km.toLocaleString("pt-BR")} km`

// Distância em linha reta entre dois pontos (fórmula de Haversine), em km
export function distanceKm(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
) {
  const R = 6371 // raio da Terra em km
  const rad = (deg: number) => (deg * Math.PI) / 180
  const dLat = rad(to.latitude - from.latitude)
  const dLon = rad(to.longitude - from.longitude)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(from.latitude)) * Math.cos(rad(to.latitude)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}