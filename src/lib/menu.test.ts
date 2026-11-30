import { describe, expect, it } from "vitest"
import { currentDayPart, getStoreMenu, isInSeason } from "./menu"
import { products } from "@/data/products"
import { stores } from "@/data/stores"
import type { Product } from "@/types"

// Produto mínimo só para testar a sazonalidade
const seasonal = (start: string, end: string) =>
  ({ ...products[0], seasonal: { label: "Teste", start, end } }) as Product

describe("isInSeason (RN02 — itens sazonais)", () => {
  it("produto sem período está sempre disponível", () => {
    expect(isInSeason({ ...products[0], seasonal: undefined }, "03-10")).toBe(true)
  })

  it("respeita o período dentro do mesmo ano (São João)", () => {
    const junino = seasonal("06-01", "07-31")
    expect(isInSeason(junino, "06-15")).toBe(true)
    expect(isInSeason(junino, "07-31")).toBe(true)
    expect(isInSeason(junino, "08-01")).toBe(false)
  })

  it("trata período que vira o ano (dez → jan)", () => {
    const virada = seasonal("12-01", "01-15")
    expect(isInSeason(virada, "12-25")).toBe(true)
    expect(isInSeason(virada, "01-10")).toBe(true)
    expect(isInSeason(virada, "02-01")).toBe(false)
  })
})

describe("getStoreMenu (RN01 — cardápio por unidade)", () => {
  const fullStore = stores.find((s) => s.format === "full")!
  const reducedStore = stores.find((s) => s.format === "reduced")!

  it("unidade de cozinha reduzida não serve itens que exigem cozinha completa", () => {
    const menu = getStoreMenu(reducedStore, "11-15")
    const needsKitchen = menu.filter((m) => m.product.requiresFullKitchen)
    expect(needsKitchen.length).toBeGreaterThan(0)
    expect(needsKitchen.every((m) => m.availability === "not_served")).toBe(true)
  })

  it("item em falta hoje aparece como esgotado", () => {
    const store = stores.find((s) => s.unavailableToday.length > 0)!
    const menu = getStoreMenu(store, "11-15")
    const missing = menu.filter((m) => store.unavailableToday.includes(m.product.id))
    expect(missing.every((m) => m.availability === "out_of_stock")).toBe(true)
  })

  it("itens juninos aparecem em junho e somem em novembro", () => {
    const juninos = products.filter((p) => p.seasonal?.start === "06-01")
    const ids = (monthDay: string) => getStoreMenu(fullStore, monthDay).map((m) => m.product.id)
    expect(juninos.length).toBeGreaterThan(0)
    juninos.forEach((p) => {
      expect(ids("06-15")).toContain(p.id)
      expect(ids("11-15")).not.toContain(p.id)
    })
  })
})

describe("currentDayPart", () => {
  const at = (hour: number) => new Date(2026, 10, 29, hour)
  it("abre na aba certa conforme a hora", () => {
    expect(currentDayPart(at(8))).toBe("breakfast")
    expect(currentDayPart(at(12))).toBe("lunch")
    expect(currentDayPart(at(17))).toBe("snack")
  })
})