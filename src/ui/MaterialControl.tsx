import { useId } from 'react'
import type { OptionItem } from '../products/types'

export interface MaterialControlProps {
  /** Accessible name for the radio group. */
  ariaLabel: string
  /** Currently selected option id. */
  value: string
  /** Selectable finishes (each option's `name` + `description` is shown). */
  options: readonly OptionItem[]
  onChange: (id: string) => void
}

/**
 * Material selector as a native radio group. Native radios give full keyboard
 * support (arrow keys, roving tabindex) for free. Presentational — the parent
 * supplies the value, options and change handler.
 */
export function MaterialControl({ ariaLabel, value, options, onChange }: MaterialControlProps) {
  const name = useId()

  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={ariaLabel}>
      {options.map((material) => {
        const active = material.id === value
        const id = `${name}-${material.id}`
        return (
          <label
            key={material.id}
            htmlFor={id}
            className={`flex cursor-pointer flex-col gap-0.5 rounded-lg border px-3 py-2.5 transition focus-within:ring-2 focus-within:ring-zinc-900 focus-within:ring-offset-2 focus-within:ring-offset-white dark:focus-within:ring-white dark:focus-within:ring-offset-black/60 ${
              active
                ? 'border-zinc-900/70 bg-black/[0.06] dark:border-white/70 dark:bg-white/10'
                : 'border-black/10 bg-black/[0.02] hover:border-black/25 hover:bg-black/[0.05] dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/30 dark:hover:bg-white/[0.06]'
            }`}
          >
            <input
              id={id}
              type="radio"
              name={name}
              value={material.id}
              checked={active}
              onChange={() => onChange(material.id)}
              className="sr-only"
            />
            <span className="text-sm font-medium text-zinc-800 dark:text-white/90">
              {material.name}
            </span>
            <span className="text-[0.68rem] leading-tight text-zinc-500 dark:text-white/40">
              {material.description}
            </span>
          </label>
        )
      })}
    </div>
  )
}
