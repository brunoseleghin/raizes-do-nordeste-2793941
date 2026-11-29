import { useState } from "react"
import { Link, Navigate, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { products } from "@/data/products"
import { formatPrice } from "@/lib/format"
import { useSelectedStore } from "@/context/useSelectedStore"
import { useCart } from "@/context/useCart"

export default function ProductPage() {
  const { id } = useParams()
  const { store } = useSelectedStore()
  const { addItem } = useCart()
  const navigate = useNavigate()

  const product = products.find((p) => p.id === id)

  // Variação obrigatória já vem com a primeira opção marcada
  const [variantId, setVariantId] = useState(product?.variants?.options[0]?.id ?? null)
  const [addonIds, setAddonIds] = useState<string[]>([])
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState("")

  if (!store) return <Navigate to="/" replace />

  if (!product) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">Produto não encontrado.</p>
        <Link to="/cardapio" className="mt-4 inline-block text-primary underline">
          Voltar ao cardápio
        </Link>
      </div>
    )
  }

  const variant = product.variants?.options.find((o) => o.id === variantId)
  const addons = product.addons?.options.filter((o) => addonIds.includes(o.id)) ?? []
  const maxAddons = product.addons?.max ?? 0
  const unitPrice =
    product.price + (variant?.extraPrice ?? 0) + addons.reduce((sum, o) => sum + o.extraPrice, 0)

  const toggleAddon = (addonId: string) =>
    setAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((x) => x !== addonId) : [...prev, addonId],
    )

  const handleAdd = () => {
    const chosen = [...(variant ? [variant] : []), ...addons]
    addItem({
      productId: product.id,
      name: product.name,
      unitPrice,
      optionIds: chosen.map((o) => o.id),
      optionNames: chosen.map((o) => o.name),
      quantity,
      notes: notes.trim() || undefined,
    })
    navigate("/carrinho")
  }

  const priceTag = (extra: number) => (extra > 0 ? `+ ${formatPrice(extra)}` : "")

  return (
    <div className="mx-auto max-w-xl space-y-6 pb-24">
      <Link to="/cardapio" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Cardápio
      </Link>

      <img
        src={product.image}
        alt=""
        className="mx-auto aspect-square w-full max-w-sm rounded-2xl object-cover"
      />

      <div>
        <h1 className="font-display text-3xl">{product.name}</h1>
        <p className="mt-2 text-muted-foreground">{product.description}</p>
        <p className="mt-3 text-xl font-semibold text-primary">{formatPrice(product.price)}</p>
      </div>

      {/* Escolha obrigatória: radio (só uma) */}
      {product.variants && (
        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold">
            {product.variants.title} <span className="text-sm font-normal text-muted-foreground">(obrigatório)</span>
          </legend>
          {product.variants.options.map((o) => (
            <label key={o.id} className="flex cursor-pointer items-center gap-3 rounded-lg border bg-card p-3 has-[:checked]:border-primary">
              <input type="radio" name="variant" className="size-4 accent-[var(--primary)]"
                checked={variantId === o.id} onChange={() => setVariantId(o.id)} />
              <span className="flex-1">{o.name}</span>
              <span className="text-sm text-muted-foreground">{priceTag(o.extraPrice)}</span>
            </label>
          ))}
        </fieldset>
      )}

      {/* Adicionais opcionais: checkbox com limite */}
      {product.addons && (
        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold">
            Adicionais <span className="text-sm font-normal text-muted-foreground">(até {maxAddons})</span>
          </legend>
          {product.addons.options.map((o) => {
            const checked = addonIds.includes(o.id)
            const blocked = !checked && addonIds.length >= maxAddons
            return (
              <label key={o.id} className="flex cursor-pointer items-center gap-3 rounded-lg border bg-card p-3 has-[:checked]:border-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
                <input type="checkbox" className="size-4 accent-[var(--primary)]"
                  checked={checked} disabled={blocked} onChange={() => toggleAddon(o.id)} />
                <span className="flex-1">{o.name}</span>
                <span className="text-sm text-muted-foreground">{priceTag(o.extraPrice)}</span>
              </label>
            )
          })}
        </fieldset>
      )}

      <div className="space-y-2">
        <label htmlFor="notes" className="font-semibold">Observações</label>
        <textarea
          id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={140} rows={2}
          placeholder="Ex.: sem cebola"
          className="w-full rounded-lg border bg-card p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {/* Barra fixa: quantidade + adicionar */}
      <div className="fixed inset-x-0 bottom-16 border-t bg-background/95 p-4 backdrop-blur md:bottom-0">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border bg-card p-1">
            <Button size="icon" variant="ghost" className="rounded-full" aria-label="Diminuir quantidade"
              disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)}>
              <Minus className="size-4" />
            </Button>
            <span className="w-6 text-center font-semibold" aria-live="polite">{quantity}</span>
            <Button size="icon" variant="ghost" className="rounded-full" aria-label="Aumentar quantidade"
              onClick={() => setQuantity((q) => Math.min(q + 1, 20))}>
              <Plus className="size-4" />
            </Button>
          </div>
          <Button className="flex-1 rounded-full" size="lg" onClick={handleAdd}>
            Adicionar · {formatPrice(unitPrice * quantity)}
          </Button>
        </div>
      </div>
    </div>
  )
}