/**
 * A labelled colourway swatch: a rounded tile split diagonally into the base and
 * accent keycap colours, with the name beneath. Purely presentational — the
 * caller owns selection state and the `onClick` handler.
 */
export interface SwatchButtonProps {
  name: string
  baseColor: string
  accentColor: string
  active: boolean
  onClick: () => void
}

export function SwatchButton({ name, baseColor, accentColor, active, onClick }: SwatchButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={name}
      className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-lg p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/60"
    >
      <span
        aria-hidden
        className={`h-10 w-10 rounded-md ring-1 transition ${
          active ? 'ring-2 ring-white' : 'ring-white/15 group-hover:ring-white/40'
        }`}
        style={{
          background: `linear-gradient(135deg, ${baseColor} 0 58%, ${accentColor} 58% 100%)`,
        }}
      />
      <span className={`text-[0.68rem] leading-none ${active ? 'text-white' : 'text-white/50'}`}>
        {name}
      </span>
    </button>
  )
}
