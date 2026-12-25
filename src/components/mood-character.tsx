import { getMood, type MoodType } from '@/lib/hooks/useMood'
import { cn } from '@/lib/utils'

// Closed outline around (50, 50) whose radius varies with the angle.
function outline(radius: (angle: number) => number, steps = 120): string {
  const points = Array.from({ length: steps }, (_, i) => {
    const angle = (i / steps) * Math.PI * 2 - Math.PI / 2
    const r = radius(angle + Math.PI / 2)
    return `${(50 + r * Math.cos(angle)).toFixed(1)} ${(50 + r * Math.sin(angle)).toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}

const INK = '#14261f'

type Character = { body: string; ink: string; face: React.ReactNode }

const eyes = (y: number, r = 4) => (
  <g className="mood-eyes" fill="currentColor" stroke="none">
    <circle cx="38" cy={y} r={r} />
    <circle cx="62" cy={y} r={r} />
  </g>
)

// Every mood has its own silhouette, so it is recognisable without color.
const CHARACTERS: Record<MoodType, Character> = {
  happy: {
    body: outline((a) => 42 + 4 * Math.cos(8 * a)),
    ink: INK,
    face: <>{eyes(44)}<path d="M35 56Q50 74 65 56" /></>,
  },
  excited: {
    body: outline((a) => 38 + 8 * Math.cos(5 * a)),
    ink: INK,
    face: (
      <>
        <path d="M33 45Q38 37 43 45M57 45Q62 37 67 45" />
        <path d="M38 54H62Q60 70 50 70T38 54Z" fill="currentColor" />
      </>
    ),
  },
  calm: {
    body: 'M50 14C76 14 95 31 95 53S76 87 50 87 5 75 5 53 24 14 50 14Z',
    ink: INK,
    face: <path d="M31 47Q37 53 43 47M57 47Q63 53 69 47M41 62Q50 68 59 62" />,
  },
  sad: {
    body: 'M50 4C57 20 86 38 86 62 86 82 70 95 50 95S14 82 14 62C14 38 43 20 50 4Z',
    ink: '#ffffff',
    face: <>{eyes(56)}<path d="M39 76Q50 66 61 76M31 48L41 44M69 48L59 44" /></>,
  },
  angry: {
    body: outline((a) => {
      const wave = Math.abs((((a * 11) / (Math.PI * 2)) % 1) * 2 - 1)
      return 36 + 11 * wave
    }, 132),
    ink: '#ffffff',
    face: <>{eyes(50)}<path d="M29 38L43 44M71 38L57 44M39 67Q50 58 61 67" /></>,
  },
  stressed: {
    body: outline((a) => 41 + 2.5 * Math.cos(9 * a) + 3 * Math.sin(4 * a)),
    ink: '#ffffff',
    face: <>{eyes(44, 5)}<path d="M33 64L39 59 45 65 51 59 57 65 63 59 68 64" /></>,
  },
  tired: {
    body: 'M50 26C70 26 80 40 86 58 90 70 98 74 96 82 94 88 82 88 50 88S6 88 4 82C2 74 10 70 14 58 20 40 30 26 50 26Z',
    ink: INK,
    face: <><path d="M31 56H43M57 56H69" /><ellipse cx="50" cy="72" rx="5" ry="6" fill="currentColor" stroke="none" /></>,
  },
  neutral: {
    body: 'M34 10H66Q90 10 90 34V66Q90 90 66 90H34Q10 90 10 66V34Q10 10 34 10Z',
    ink: INK,
    face: <>{eyes(45)}<path d="M38 64H62" /></>,
  },
}

// Extra details for large characters: tears, steam, sparkles and snoring.
const EFFECTS: Partial<Record<MoodType, React.ReactNode>> = {
  sad: (
    <g fill="#bfe0ff">
      <ellipse className="mood-tear" cx="36" cy="64" rx="3" ry="4.5" />
      <ellipse className="mood-tear mood-delay" cx="64" cy="64" rx="3" ry="4.5" />
    </g>
  ),
  angry: (
    <g fill="#ffffff">
      <circle className="mood-steam" cx="22" cy="12" r="5" />
      <circle className="mood-steam mood-delay" cx="78" cy="12" r="5" />
    </g>
  ),
  excited: (
    <g fill="#ffffff">
      <path className="mood-sparkle" d="M10 14L12.5 21.5 20 24 12.5 26.5 10 34 7.5 26.5 0 24 7.5 21.5Z" />
      <path className="mood-sparkle mood-delay" d="M90 10L92.5 17.5 100 20 92.5 22.5 90 30 87.5 22.5 80 20 87.5 17.5Z" />
    </g>
  ),
  tired: (
    <g fill={INK} fontFamily="var(--font-bricolage)" fontWeight="700">
      <text className="mood-snore" x="72" y="26" fontSize="16">z</text>
      <text className="mood-snore mood-delay" x="72" y="26" fontSize="16">z</text>
    </g>
  ),
}

type Props = {
  type: string
  className?: string
  live?: boolean // idle movement and blinking
  effects?: boolean
}

export function MoodCharacter({ type, className, live = false, effects = false }: Props) {
  const mood = (type in CHARACTERS ? type : 'neutral') as MoodType
  const character = CHARACTERS[mood]
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={cn('size-10 shrink-0 overflow-visible', live && `mood-live mood-live-${mood}`, className)}
    >
      <path className="mood-body" d={character.body} fill={getMood(type).color} />
      <g
        className="mood-face"
        color={character.ink}
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {character.face}
      </g>
      {effects && EFFECTS[mood]}
    </svg>
  )
}
