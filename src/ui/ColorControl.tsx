import { useId } from 'react'
import type { OptionItem } from '../products/types'

/** Normalise a colour to lowercase `#rrggbb` for reliable comparison. */
function normalizeHex(hex: string): string {
  return hex.trim().toLowerCase()
}

export interface ColorControlProps {
  /** Current `#rrggbb` colour. */
  value: string
  /** Called with the new colour (custom picker or a preset swatch). */
  onChange: (color: string) => void
  /** Curated preset swatches (each option's `swatch`/`id` is its colour). */
  presets: readonly OptionItem[]
}

/**
 * Colour picker: a native `<input type="color">` plus a row of curated preset
 * swatches. Presentational — the parent supplies the value and change handler, so
 * it can be reused by any product's colour category.
 */
export function ColorControl({ value, onChange, presets }: ColorControlProps) {
  const inputId = useId()
  const current = normalizeHex(value)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <label
          htmlFor={inputId}
          className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-1 ring-black/15 transition hover:ring-black/30 dark:ring-white/15 dark:hover:ring-white/30"
          style={{ backgroundColor: value }}
        >
          <input
            id={inputId}
            type="color"
            value={current}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        <div className="flex flex-col">
          <label
            htmlFor={inputId}
            className="cursor-pointer text-sm text-zinc-700 dark:text-white/80"
          >
            Custom colour
          </label>
          <span className="font-mono text-xs uppercase text-zinc-500 dark:text-white/40">
            {current}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Colour presets">
        {presets.map((preset) => {
          const color = preset.swatch ?? preset.id
          const active = normalizeHex(color) === current
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange(color)}
              aria-pressed={active}
              title={preset.name}
              className={`h-8 w-8 rounded-md ring-1 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-black/60 ${
                active
                  ? 'ring-2 ring-zinc-900 dark:ring-white'
                  : 'ring-black/15 hover:ring-black/40 dark:ring-white/15 dark:hover:ring-white/40'
              }`}
              style={{ backgroundColor: color }}
            >
              <span className="sr-only">{preset.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
