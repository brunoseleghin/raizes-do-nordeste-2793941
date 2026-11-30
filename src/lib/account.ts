import type { Consents, Customer } from "@/types"

// Simulação do back-end de contas no localStorage (protótipo).
// Em produção: API com senha em bcrypt/argon2 e sessão via token.
const ACCOUNTS_KEY = "raizes:accounts"
const SESSION_KEY = "raizes:session"
const CHANGE_EVENT = "raizes:account-change"

const read = (key: string) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

const write = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // sem localStorage: a conta só existe nesta sessão
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function loadAccounts(): Customer[] {
  try {
    return JSON.parse(read(ACCOUNTS_KEY) ?? "[]") as Customer[]
  } catch {
    return []
  }
}

const saveAccounts = (accounts: Customer[]) => write(ACCOUNTS_KEY, JSON.stringify(accounts))

// Snapshot em texto (estável) para o useSyncExternalStore
export const readAccountSnapshot = () => `${read(SESSION_KEY) ?? ""}|${read(ACCOUNTS_KEY) ?? ""}`

export function currentCustomerFrom(snapshot: string): Customer | null {
  const sessionId = snapshot.split("|")[0]
  if (!sessionId) return null
  return loadAccounts().find((c) => c.id === sessionId) ?? null
}

export function subscribeAccount(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

async function hashPassword(password: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("")
}

const normalizeEmail = (email: string) => email.trim().toLowerCase()

export interface SignUpData {
  name: string
  email: string
  phone?: string
  password: string
  consents: Omit<Consents, "updatedAt">
}

export async function signUp(data: SignUpData): Promise<Customer | "email_taken"> {
  const email = normalizeEmail(data.email)
  const accounts = loadAccounts()
  if (accounts.some((c) => c.email === email)) return "email_taken"

  const now = new Date().toISOString()
  const customer: Customer = {
    id: crypto.randomUUID(),
    name: data.name.trim(),
    email,
    phone: data.phone?.trim() || undefined,
    passwordHash: await hashPassword(data.password),
    consents: { ...data.consents, updatedAt: now },
    points: 0,
    createdAt: now,
  }
  saveAccounts([...accounts, customer])
  write(SESSION_KEY, customer.id)
  return customer
}

export async function logIn(email: string, password: string): Promise<Customer | null> {
  const hash = await hashPassword(password)
  const customer = loadAccounts().find((c) => c.email === normalizeEmail(email) && c.passwordHash === hash)
  if (customer) write(SESSION_KEY, customer.id)
  return customer ?? null
}

export const logOut = () => write(SESSION_KEY, null)

export function updateCustomer(id: string, changes: Partial<Customer>) {
  saveAccounts(loadAccounts().map((c) => (c.id === id ? { ...c, ...changes } : c)))
}

// Eliminação da conta (LGPD, art. 18, VI): apaga os dados e encerra a sessão
export function deleteCustomer(id: string) {
  saveAccounts(loadAccounts().filter((c) => c.id !== id))
  logOut()
}

// Portabilidade (LGPD, art. 18, V): dados do titular em formato legível, sem o hash da senha
export function exportCustomerData(customer: Customer) {
  const { passwordHash: _omit, ...data } = customer
  void _omit
  const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2)], {
    type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `meus-dados-raizes-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}