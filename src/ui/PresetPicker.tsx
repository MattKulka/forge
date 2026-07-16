import { useShallow } from 'zustand/react/shallow'
import { selectActiveProduct, selectActiveSelection, useConfigurator } from '../store/useConfigurator'
import type { Preset } from '../products/types'

/** Neutral fallback swatch colours when a preset carries no `preview`. */
const NEUTRAL_PREVIEW = { primary: '#9ca3af', secondary: '#6b7280' } as const

/**
 * True when the active build matches every field of `selection`. Generic over any
 * product's selection shape: compares keys pairwise, with strings matched
 * case-insensitively (so a `#RRGGBB` colour picked via the native input still
 * matches a lowercase preset colour).
 */
function selectionMatches(
  selection: Record<string, unknown>,
  active: Record<string, unknown>,
): boolean {
  const keys = Object.keys(selection)
  if (keys.length !== Object.keys(active).length) return false
  for (const key of keys) {
    const a = selection[key]
    const b = active[key]
    if (typeof a === 'string' && typeof b === 'string') {
      if (a.toLowerCase() !== b.toLowerCase()) return false
    } else if (a !== b) {
      return false
    }
  }
  return true
}

/**
 * Full-build presets for the active product. Each card previews the build via the
 * product-supplied `preset.preview` split swatch (falling back to a neutral swatch)
 * and applies the whole selection at once — the price tweens, colours ease into
 * place, and the camera frames the model. `aria-pressed` reflects the preset the
 * current build matches (a case-insensitive shallow compare against the active
 * selection — selections are flat records of primitives), so this works for the
 * keyboard, the mug, and any future flat-selection product with no changes.
 */
export function PresetPicker() {
  const presets = useConfigurator(useShallow((s) => selectActiveProduct(s).presets))
  const selection = useConfigurator(
    useShallow((s) => selectActiveSelection(s) as Record<string, unknown>),
  )
  const applyPreset = useConfigurator((s) => s.applyPreset)
  const setActiveCategory = useConfigurator((s) => s.setActiveCategory)

  const columns = Math.min(presets.length, 3)

  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      role="group"
      aria-label="Preset builds"
    >
      {presets.map((preset: Preset<unknown>) => {
        const preview = preset.preview ?? NEUTRAL_PREVIEW
        const active = selectionMatches(preset.selection as Record<string, unknown>, selection)
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              setActiveCategory('presets')
              applyPreset(preset.id)
            }}
            aria-pressed={active}
            title={preset.description}
            className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-black/60 ${
              active
                ? 'border-zinc-900/70 bg-black/[0.06] dark:border-white/70 dark:bg-white/10'
                : 'border-black/10 bg-black/[0.02] hover:border-black/25 hover:bg-black/[0.05] dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/30 dark:hover:bg-white/[0.06]'
            }`}
          >
            <span
              aria-hidden
              className="h-12 w-full"
              style={{
                background: `linear-gradient(135deg, ${preview.primary} 0 55%, ${preview.secondary} 55% 100%)`,
              }}
            />
            <span
              className={`px-2 py-1.5 text-xs font-medium ${
                active ? 'text-zinc-900 dark:text-white' : 'text-zinc-600 dark:text-white/70'
              }`}
            >
              {preset.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}
