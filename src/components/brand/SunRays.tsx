// Sol raiado de xilogravura, usado como fundo decorativo (cor via currentColor)
const rays = Array.from({ length: 24 }, (_, i) => {
  const a = (i * Math.PI) / 12
  const p = (r: number, t: number) =>
    `${(60 + r * Math.cos(t)).toFixed(1)},${(60 + r * Math.sin(t)).toFixed(1)}`
  return `${p(18, a - 0.07)} ${p(60, a)} ${p(18, a + 0.07)}`
})

export default function SunRays({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className} fill="currentColor">
      {rays.map((points) => (
        <polygon key={points} points={points} />
      ))}
      <circle cx="60" cy="60" r="16" />
    </svg>
  )
}