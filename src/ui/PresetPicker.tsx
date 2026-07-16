import { useShallow } from 'zustand/react/shallow'
import { COLORWAYS, PRESETS, type ConfigSelection, type Preset } from '../config/options'
import { selectActiveSelection, useConfigurator } from '../store/useConfigurator'

/** True when the current build matches every slice of `preset`. */
function matches(preset: Preset, selection: ConfigSelection): boolean {
  const s = preset.selection
  return (
    selection.caseColor.toLowerCase() === s.caseColor.toLowerCase() &&
    selection.caseMaterial === s.caseMaterial &&
    selection.colorway === s.colorway &&
    selection.switchType === s.switchType &&
    selection.layout === s.layout
  )
}

/**
 * Full-build presets. Each card previews the build via its case colour and its
 * colourway accent, and applies the whole selection at once — the price tweens,
 * the case colour/material ease into place, and the camera frames the board.
 * `aria-pressed` reflects the preset the current build matches (if any).
 */
export function PresetPicker() {
  const selection = useConfigurator(useShallow((s) => selectActiveSelection(s) as ConfigSelection))
  const applyPreset = useConfigurator((s) => s.applyPreset)
  const setActiveCategory = useConfigurator((s) => s.setActiveCategory)

  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Preset builds">
      {PRESETS.map((preset) => {
        const accent = COLORWAYS[preset.selection.colorway].accentColor
        const active = matches(preset, selection)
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
                background: `linear-gradient(135deg, ${preset.selection.caseColor} 0 55%, ${accent} 55% 100%)`,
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
