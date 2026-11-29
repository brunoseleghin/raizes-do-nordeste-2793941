import { useCallback, useMemo, useState, type ReactNode } from "react"
import type { CartItem } from "@/types"
import { CartContext, type NewCartItem } from "./cart-context"
import { useSelectedStore } from "./useSelectedStore"

const STORAGE_KEY = "raizes:cart"

// A sacola fica separada por unidade: trocar de loja não mistura cardápios
type CartsByStore = Record<string, CartItem[]>

function loadCarts(): CartsByStore {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as CartsByStore
  } catch {
    return {}
  }
}

function saveCarts(carts: CartsByStore) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(carts))
  } catch {
    // sem localStorage (modo privado): a sacola só vive na memória
  }
}

// Mesmo produto + mesmas opções + mesma observação = mesma linha na sacola
const sameChoice = (a: NewCartItem, b: CartItem) =>
  a.productId === b.productId &&
  (a.notes ?? "") === (b.notes ?? "") &&
  [...a.optionIds].sort().join() === [...b.optionIds].sort().join()

export function CartProvider({ children }: { children: ReactNode }) {
  const { store } = useSelectedStore()
  const [carts, setCarts] = useState<CartsByStore>(loadCarts)
  const storeId = store?.id

  const update = useCallback(
    (fn: (items: CartItem[]) => CartItem[]) => {
      if (!storeId) return
      setCarts((prev) => {
        const next = { ...prev, [storeId]: fn(prev[storeId] ?? []) }
        saveCarts(next)
        return next
      })
    },
    [storeId],
  )

  const value = useMemo(() => {
    const items = storeId ? (carts[storeId] ?? []) : []
    return {
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
      addItem: (item: NewCartItem) =>
        update((list) => {
          const found = list.find((i) => sameChoice(item, i))
          return found
            ? list.map((i) => (i === found ? { ...i, quantity: i.quantity + item.quantity } : i))
            : [...list, { ...item, id: crypto.randomUUID() }]
        }),
      updateQuantity: (id: string, quantity: number) =>
        update((list) =>
          quantity <= 0
            ? list.filter((i) => i.id !== id)
            : list.map((i) => (i.id === id ? { ...i, quantity } : i)),
        ),
      removeItem: (id: string) => update((list) => list.filter((i) => i.id !== id)),
      clear: () => update(() => []),
    }
  }, [carts, storeId, update])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}