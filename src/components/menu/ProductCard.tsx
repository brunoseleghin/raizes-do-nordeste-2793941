import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { availabilityLabel, type MenuItem } from "@/lib/menu"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

export default function ProductCard({ item }: { item: MenuItem }) {
  const { product, availability } = item
  const available = availability === "available"

  const content = (
    <div className="flex gap-3 p-3">
      {/* espaço da foto do produto (sem imagens no protótipo) */}
      {product.image && (
        <img
          src={product.image}
          alt=""
          loading="lazy"
          className={cn(
          "size-20 shrink-0 rounded-lg object-cover",
          !available && "grayscale opacity-70"
          )}
        />
      )}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={cn("font-semibold", !available && "text-muted-foreground line-through")}>
            {product.name}
          </h3>
          {product.seasonal && (
            <Badge className="bg-accent text-accent-foreground">{product.seasonal.label}</Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {available ? product.description : availabilityLabel[availability]}
        </p>
        {available && <p className="font-semibold">{formatPrice(product.price)}</p>}
      </div>
    </div>
  )

  // Item indisponível não é link: não dá para abrir nem pôr na sacola
  return available ? (
    <Link
      to={`/produto/${product.id}`}
      className="block h-full rounded-xl border bg-card transition-colors hover:border-primary"
    >
      {content}
    </Link>
  ) : (
    <div className="h-full rounded-xl border border-dashed bg-card opacity-75">{content}</div>
  )
}