import { useContext } from "react"
import { SelectedStoreContext } from "./store-context"
import { stores } from "@/data/stores"

export function useSelectedStore() {
  const ctx = useContext(SelectedStoreContext)
  if (!ctx) throw new Error("useSelectedStore precisa estar dentro de SelectedStoreProvider")
  const store = stores.find((s) => s.id === ctx.storeId) ?? null
  return { ...ctx, store }
}