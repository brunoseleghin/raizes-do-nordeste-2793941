import { useState, type ReactNode } from "react"
import { SelectedStoreContext } from "./store-context"

const KEY = "raizes:storeId"

// Guarda só o id da unidade (não é dado pessoal), para não perguntar de novo a cada visita
function readSaved(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export default function SelectedStoreProvider({ children }: { children: ReactNode }) {
  const [storeId, setState] = useState<string | null>(readSaved)

  const setStoreId = (id: string) => {
    setState(id)
    try {
      localStorage.setItem(KEY, id)
    } catch {
      // navegador sem armazenamento: segue funcionando só em memória
    }
  }

  return (
    <SelectedStoreContext.Provider value={{ storeId, setStoreId }}>
      {children}
    </SelectedStoreContext.Provider>
  )
}