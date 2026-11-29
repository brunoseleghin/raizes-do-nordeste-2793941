import { createContext } from "react"
import type { CartItem } from "@/types"

export type NewCartItem = Omit<CartItem, "id">

export type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  addItem: (item: NewCartItem) => void
  updateQuantity: (id: string, quantity: number) => void
  removeItem: (id: string) => void
  clear: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)