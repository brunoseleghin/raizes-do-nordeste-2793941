import { useMemo, useSyncExternalStore } from "react"
import { parseCookieConsent, readCookieConsentRaw, subscribeCookieConsent } from "@/lib/cookie-consent"

// Lê a preferência e re-renderiza quando ela muda em qualquer lugar do app
export function useCookieConsent() {
  const raw = useSyncExternalStore(subscribeCookieConsent, readCookieConsentRaw)
  return useMemo(() => parseCookieConsent(raw), [raw])
}