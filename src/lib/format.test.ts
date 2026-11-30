import { describe, expect, it } from "vitest"
import { formatPrice } from "./format"

describe("formatPrice", () => {
  it("converte centavos para reais no padrão brasileiro", () => {
    expect(formatPrice(1890)).toMatch(/^R\$\s18,90$/)
    expect(formatPrice(5)).toMatch(/^R\$\s0,05$/)
    expect(formatPrice(123456)).toMatch(/^R\$\s1\.234,56$/)
  })
})