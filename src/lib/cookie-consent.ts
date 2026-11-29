// Preferência de cookies (LGPD). Essenciais não dependem de consentimento;
// "analytics" é opcional e só seria carregado se a pessoa aceitar.
export interface CookieConsent {
  analytics: boolean
  decidedAt: string // ISO: quando a pessoa escolheu (registro do consentimento)
}

const STORAGE_KEY = "raizes:cookie-consent"
const CHANGE_EVENT = "raizes:cookie-consent-change"

export function readCookieConsentRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function parseCookieConsent(raw: string | null): CookieConsent | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as CookieConsent
  } catch {
    return null
  }
}

export function saveCookieConsent(analytics: boolean) {
  const consent: CookieConsent = { analytics, decidedAt: new Date().toISOString() }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent))
  } catch {
    // sem localStorage: o aviso volta a aparecer na próxima visita
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function clearCookieConsent() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignora
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

// Avisa quem estiver ouvindo (banner, central de privacidade) quando a escolha muda
export function subscribeCookieConsent(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}