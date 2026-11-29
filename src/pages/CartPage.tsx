import { Link, Navigate } from "react-router-dom"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { products } from "@/data/products"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useSelectedStore } from "@/context/useSelectedStore"
import { useCart } from "@/context/useCart"

export default function CartPage() {
  const { store } = useSelectedStore()
  const { items, count, subtotal, updateQuantity, removeItem, clear } = useCart()

  if (!store) return <Navigate to="/" replace />

  // Sacola vazia
  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <ShoppingBag className="size-12 text-muted-foreground" aria-hidden />
        <h1 className="font-display text-2xl">Sua sacola está vazia</h1>
        <p className="text-muted-foreground">Escolha algo gostoso no cardápio da unidade {store.name}.</p>
        <Link to="/cardapio" className={cn(buttonVariants(), "rounded-full px-6")}>
          Ver cardápio
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 pb-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Sacola</h1>
          <p className="text-sm text-muted-foreground">
            Retirada na unidade <strong className="text-foreground">{store.name}</strong>
          </p>
        </div>
        <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={clear}>
          Esvaziar
        </Button>
      </div>

      <ul className="space-y-3">
        {items.map((item) => {
          const image = products.find((p) => p.id === item.productId)?.image
          return (
            <li key={item.id} className="flex gap-3 rounded-xl border bg-card p-3">
              {image && <img src={image} alt="" className="size-16 shrink-0 rounded-lg object-cover" />}

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold">{item.name}</p>
                  <Button size="icon" variant="ghost" className="-mt-1 -mr-1 size-8 text-muted-foreground"
                    aria-label={`Remover ${item.name}`} onClick={() => removeItem(item.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                {item.optionNames.length > 0 && (
                  <p className="text-sm text-muted-foreground">{item.optionNames.join(" · ")}</p>
                )}
                {item.notes && <p className="text-sm italic text-muted-foreground">“{item.notes}”</p>}

                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1 rounded-full border p-0.5">
                    <Button size="icon" variant="ghost" className="size-7 rounded-full"
                      aria-label={`Diminuir quantidade de ${item.name}`}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                      <Minus className="size-3.5" />
                    </Button>
                    <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{item.quantity}</span>
                    <Button size="icon" variant="ghost" className="size-7 rounded-full"
                      aria-label={`Aumentar quantidade de ${item.name}`}
                      disabled={item.quantity >= 20}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                      <Plus className="size-3.5" />
                    </Button>
                  </div>
                  <p className="font-semibold">{formatPrice(item.unitPrice * item.quantity)}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <Link to="/cardapio" className="block text-center text-sm text-primary underline-offset-4 hover:underline">
        + Adicionar mais itens
      </Link>

      {/* Resumo */}
      <div className="space-y-3 rounded-xl border bg-card p-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">
            {count} {count === 1 ? "item" : "itens"}
          </span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-lg font-semibold">
          <span>Total</span>
          <span className="text-primary">{formatPrice(subtotal)}</span>
        </div>
        <Link to="/checkout" className={cn(buttonVariants({ size: "lg" }), "w-full rounded-full")}>
          Continuar para pagamento
        </Link>
      </div>
    </div>
  )
}