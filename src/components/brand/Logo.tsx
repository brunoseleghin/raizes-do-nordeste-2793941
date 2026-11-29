import { useId } from "react"

// Selo da marca: mandacaru diante do sol raiado, nome no arco de cima
// e "Comida de casa" no arco de baixo (ambos de pé, centralizados entre os aros).
// As cores vêm do tema (index.css): aro e texto em --primary, sol em --accent,
// cacto em --secondary.
// variant "color": para fundo claro | "white": para fundo na cor primária
type LogoProps = {
  variant?: "color" | "white"
  size?: number
  className?: string
}

// 16 raios triangulares em volta do sol
const rays = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8
  const w = 0.12
  const p = (r: number, t: number) =>
    `${(60 + r * Math.cos(t)).toFixed(1)},${(60 + r * Math.sin(t)).toFixed(1)}`
  return `${p(24, a - w)} ${p(31, a)} ${p(24, a + w)}`
})

const textStyle = {
  fontFamily: '"Alfa Slab One", Georgia, serif',
  fontSize: 10,
  letterSpacing: 1.2,
}

export default function Logo({ variant = "color", size = 120, className }: LogoProps) {
  const id = useId()
  const ring = variant === "white" ? "var(--primary-foreground)" : "var(--primary)"
  const cactus = "var(--secondary)" // mandacaru verde, nas duas versões
  const sun = "var(--accent)"

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label="Raízes do Nordeste"
      className={className}
    >
      <defs>
        {/* arco de cima (horário) e de baixo (anti-horário, para o texto ficar de pé) */}
        <path id={`${id}-top`} d="M14 60 A46 46 0 0 1 106 60" />
        <path id={`${id}-bottom`} d="M14 60 A46 46 0 0 0 106 60" />
      </defs>

      {/* aros externo e interno */}
      <circle cx="60" cy="60" r="58" fill="none" stroke={ring} strokeWidth="2.5" />
      <circle cx="60" cy="60" r="34" fill="none" stroke={ring} strokeWidth="1.5" />

      {/* textos centralizados no meio da faixa entre os aros */}
      <text fill={ring} style={textStyle} dominantBaseline="central">
        <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">
          RAÍZES DO NORDESTE
        </textPath>
      </text>
      <text fill={ring} style={textStyle} dominantBaseline="central">
        <textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">
          COMIDA DE CASA
        </textPath>
      </text>

      {/* pontos separadores nas laterais */}
      <circle cx="14" cy="60" r="2.2" fill={ring} />
      <circle cx="106" cy="60" r="2.2" fill={ring} />

      {/* sol raiado */}
      {rays.map((points) => (
        <polygon key={points} points={points} fill={sun} />
      ))}
      <circle cx="60" cy="60" r="21" fill={sun} />

      {/* mandacaru */}
      <g stroke={cactus} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M60 75V45" />
        <path d="M60 66H50V54" />
        <path d="M60 59H70V49" />
      </g>
    </svg>
  )
}
