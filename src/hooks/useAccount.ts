import { useMemo, useSyncExternalStore } from "react"
import { currentCustomerFrom, readAccountSnapshot, subscribeAccount } from "@/lib/account"

// Cliente logado (ou null); atualiza quando entra, sai ou muda dados
export function useAccount() {
  const snapshot = useSyncExternalStore(subscribeAccount, readAccountSnapshot)
  return useMemo(() => currentCustomerFrom(snapshot), [snapshot])
}