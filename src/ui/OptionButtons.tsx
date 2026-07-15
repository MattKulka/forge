/**
 * A small, generic single-select group of labelled pill buttons. Each option may
 * carry an optional `swatch` colour dot (used by the switch-type group to preview
 * the accent colour). Accessible: `role="group"`, `aria-pressed` per button, full
 * keyboard operability and a visible focus ring.
 */
export interface OptionButtonItem<T extends string> {
  id: T
  name: string
  /** Optional colour dot shown before the label. */
  swatch?: string
}

export interface OptionButtonsProps<T extends string> {
  ariaLabel: string
  items: readonly OptionButtonItem<T>[]
  value: T
  onChange: (id: T) => void
  /** Grid column count (default 2). */
  columns?: 2 | 3
}

export function OptionButtons<T extends string>({
  ariaLabel,
  items,
  value,
  onChange,
  columns = 2,
}: OptionButtonsProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`grid gap-2 ${columns === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}
    >
      {items.map((item) => {
        const active = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-pressed={active}
            className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/60 ${
              active
                ? 'border-white/70 bg-white/10 text-white'
                : 'border-white/10 bg-white/[0.03] text-white/70 hover:border-white/30 hover:bg-white/[0.06]'
            }`}
          >
            {item.swatch ? (
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/20"
                style={{ backgroundColor: item.swatch }}
              />
            ) : null}
            {item.name}
          </button>
        )
      })}
    </div>
  )
}
