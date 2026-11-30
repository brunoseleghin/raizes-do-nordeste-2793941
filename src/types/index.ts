// Preços em centavos (ex.: 1890 = R$ 18,90) para evitar erro de arredondamento.

export type StoreFormat = "full" | "reduced"
export type DayPart = "breakfast" | "lunch" | "snack" | "drinks"

export interface Store {
  id: string
  code: string               // código da loja para uso humano, ex.: "REC01" (usado na URL do totem)
  name: string
  district: string
  city: string
  address: string
  format: StoreFormat        // cozinha completa ou reduzida
  opensAt: string            // "06:00"
  closesAt: string           // "22:00"
  distanceKm: number
  unavailableToday: string[] // ids de produtos em falta hoje nesta unidade
  latitude: number
  longitude: number
}

export interface Option {
  id: string
  name: string
  extraPrice: number
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  options?: Option[] // adicionais opcionais (ex.: queijo extra)
  dayPart: DayPart                                         // momento do dia no cardápio
  requiresFullKitchen: boolean                             // não aparece em unidade de cozinha reduzida
  seasonal?: { label: string; start: string; end: string } // período sazonal, datas "MM-DD"
  variants?: { title: string; options: Option[] }          // escolha obrigatória (ex.: tipo de massa)
  addons?: { max: number; options: Option[] }              // adicionais opcionais
}

// Item na sacola: produto + opções escolhidas + quantidade
export type CartItem = {
  id: string
  productId: string
  name: string
  unitPrice: number // em centavos, já somando as opções
  optionIds: string[]
  optionNames: string[]
  quantity: number
  notes?: string
}

export type OrderStatus =
  | "awaiting_payment" // aguardando pagamento
  | "paid"             // pago, na fila da cozinha
  | "preparing"        // em preparo
  | "ready"            // pronto para retirada
  | "completed"        // entregue ao cliente
  | "cancelled"        // cancelado (ex.: pagamento recusado e desistência)

export type PaymentMethod = "pix" | "credit" | "debit"
export type ServiceMode = "takeaway" | "dine_in" // para viagem ou comer no local
export type OrderChannel = "app" | "kiosk"       // canal de origem (app ou totem)

export interface Order {
  id: string
  code: string          // número curto para chamar no balcão, ex.: "4821"
  storeId: string
  channel: OrderChannel
  customerName: string  // só o primeiro nome, para a chamada (minimização de dados — LGPD)
  serviceMode: ServiceMode
  paymentMethod: PaymentMethod
  items: CartItem[]
  total: number         // centavos
  status: OrderStatus
  createdAt: string     // ISO
  payments?: PaymentResponse[] // histórico de tentativas (auditoria)
  customerId?: string   // só quando o cliente está logado
  pointsEarned?: number // pontos do Xodó já creditados (evita crédito em dobro)
}

// Retorno do gateway de pagamento externo (simulado)
export type PaymentResult =
  | "approved" // aprovado
  | "declined" // recusado (ex.: saldo insuficiente)
  | "pending"  // aguardando confirmação (ex.: Pix gerado e não pago)
  | "error"    // falha de comunicação / tempo esgotado

export interface PaymentResponse {
  transactionId: string
  result: PaymentResult
  message: string
  processedAt: string // ISO
}

// Consentimentos LGPD: cada finalidade é separada e registrada com data
export interface Consents {
  terms: boolean     // obrigatório: termos de uso e política de privacidade
  loyalty: boolean   // opcional: participar do programa Xodó (pontos)
  marketing: boolean // opcional: receber ofertas e novidades
  updatedAt: string  // ISO
}

export interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  passwordHash: string // nunca a senha em texto puro
  consents: Consents
  points: number
  createdAt: string
  vouchers?: Voucher[]
}

export interface Reward {
  id: string
  title: string
  description: string
  cost: number // em pontos
}

export interface Voucher {
  id: string
  code: string       // apresentado no balcão
  rewardId: string
  title: string
  createdAt: string
}