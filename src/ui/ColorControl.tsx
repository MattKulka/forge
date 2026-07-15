import { useId } from 'react'
import { CASE_COLOR_PRESETS } from '../config/options'
import { useConfigurator } from '../store/useConfigurator'

/** Normalise a colour to lowercase `#rrggbb` for reliable comparison. */
function normalizeHex(hex: string): string {
  return hex.trim().toLowerCase()
}

/**
 * Case colour picker: a native `<input type="color">` plus a row of curated
 * preset swatches. Both write straight to the store, updating the 3D case in
 * real time.
 */
export function ColorControl() {
  const inputId = useId()
  const caseColor = useConfigurator((s) => s.caseColor)
  const setCaseColor = useConfigurator((s) => s.setCaseColor)
  const current = normalizeHex(caseColor)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <label
          htmlFor={inputId}
          className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-1 ring-black/15 transition hover:ring-black/30 dark:ring-white/15 dark:hover:ring-white/30"
          style={{ backgroundColor: caseColor }}
        >
          <input
            id={inputId}
            type="color"
            value={current}
            onChange={(e) => setCaseColor(e.target.value)}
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

      <div className="flex flex-wrap gap-2" role="group" aria-label="Case colour presets">
        {CASE_COLOR_PRESETS.map((preset) => {
          const active = normalizeHex(preset.color) === current
          return (
            <button
              key={preset.name}
              type="button"
              onClick={() => setCaseColor(preset.color)}
              aria-pressed={active}
              title={preset.name}
              className={`h-8 w-8 rounded-md ring-1 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-black/60 ${
                active
                  ? 'ring-2 ring-zinc-900 dark:ring-white'
                  : 'ring-black/15 hover:ring-black/40 dark:ring-white/15 dark:hover:ring-white/40'
              }`}
              style={{ backgroundColor: preset.color }}
            >
              <span className="sr-only">{preset.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
