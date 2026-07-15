/**
 * A labelled colourway swatch: a rounded tile split diagonally into the base and
 * accent keycap colours, with the name beneath. Purely presentational — it is
 * rendered inside a {@link RadioGroup} `role="radio"` button, which owns
 * selection state, focus and keyboard handling.
 */
export interface SwatchTileProps {
  name: string
  baseColor: string
  accentColor: string
  active: boolean
}

export function SwatchTile({ name, baseColor, accentColor, active }: SwatchTileProps) {
  return (
    <span className="group flex flex-col items-center gap-1.5">
      <span
        aria-hidden
        className={`h-10 w-10 rounded-md ring-1 transition ${
          active
            ? 'ring-2 ring-zinc-900 dark:ring-white'
            : 'ring-black/15 group-hover:ring-black/40 dark:ring-white/15 dark:group-hover:ring-white/40'
        }`}
        style={{
          background: `linear-gradient(135deg, ${baseColor} 0 58%, ${accentColor} 58% 100%)`,
        }}
      />
      <span
        className={`text-[0.68rem] leading-none ${
          active ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-white/50'
        }`}
      >
        {name}
      </span>
    </span>
  )
}
