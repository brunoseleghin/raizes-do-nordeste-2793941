import { createContext } from "react"

export interface SelectedStoreValue {
  storeId: string | null
  setStoreId: (id: string) => void
}

export const SelectedStoreContext = createContext<SelectedStoreValue | null>(null)