const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

// Preços ficam em centavos no código; aqui viram "R$ 18,90"
export const formatPrice = (cents: number) => brl.format(cents / 100)