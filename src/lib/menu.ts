import type { DayPart, Product, Store } from "@/types"
import { products } from "@/data/products"

export const dayPartLabels: Record<DayPart, string> = {
  breakfast: "Café da manhã",
  lunch: "Almoço rápido",
  snack: "Lanche da tarde",
  drinks: "Bebidas",
}
export const dayParts = Object.keys(dayPartLabels) as DayPart[]

// Aba aberta por padrão conforme a hora do dia
export function currentDayPart(now: Date = new Date()): DayPart {
  const h = now.getHours()
  if (h < 11) return "breakfast"
  if (h < 15) return "lunch"
  return "snack"
}

// Data no formato "MM-DD", o mesmo usado no período sazonal dos produtos
export const toMonthDay = (d: Date) =>
  `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

// Comparar texto funciona para "MM-DD"; também trata período que vira o ano (ex.: 12-01 a 01-15)
export function isInSeason(product: Product, monthDay: string): boolean {
  if (!product.seasonal) return true
  const { start, end } = product.seasonal
  return start <= end
    ? monthDay >= start && monthDay <= end
    : monthDay >= start || monthDay <= end
}

export type Availability = "available" | "out_of_stock" | "not_served"

export interface MenuItem {
  product: Product
  availability: Availability
}

export const availabilityLabel: Record<Availability, string> = {
  available: "",
  out_of_stock: "Acabou hoje nesta unidade",
  not_served: "Indisponível nesta unidade (cozinha reduzida)",
}

// Cardápio de uma unidade: fora da época o item nem aparece (RN02);
// cozinha reduzida ou falta de estoque deixam o item visível, porém indisponível (RN01)
export function getStoreMenu(store: Store, monthDay: string): MenuItem[] {
  return products
    .filter((product) => isInSeason(product, monthDay))
    .map((product) => ({
      product,
      availability:
        product.requiresFullKitchen && store.format === "reduced"
          ? "not_served"
          : store.unavailableToday.includes(product.id)
            ? "out_of_stock"
            : "available",
    }))
}