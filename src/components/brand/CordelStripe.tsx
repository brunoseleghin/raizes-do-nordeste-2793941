// Faixa listrada do topo, inspirada na moldura das capas de cordel
export default function CordelStripe() {
  return (
    <div
      aria-hidden="true"
      className="h-2 w-full bg-[repeating-linear-gradient(90deg,var(--primary)_0_18px,var(--accent)_18px_36px,var(--secondary)_36px_54px)]"
    />
  )
}