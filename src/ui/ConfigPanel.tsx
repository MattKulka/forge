import { motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { COLORWAY_LIST, LAYOUTS, SWITCH_TYPE_LIST } from '../config/options'
import { selectPrice, useConfigurator } from '../store/useConfigurator'
import { ColorControl } from './ColorControl'
import { MaterialControl } from './MaterialControl'
import { OptionButtons } from './OptionButtons'
import { OptionGroup } from './OptionGroup'
import { PresetPicker } from './PresetPicker'
import { PriceTag } from './PriceTag'
import { SwatchButton } from './SwatchButton'

/**
 * The configurator side panel: a fixed, glassy column overlaid on the 3D scene.
 * Holds preset builds, the case colour/material, keycap colourway, switch type
 * and layout controls plus a live (animated) price footer. Interacting with a
 * section sets the active category, which re-frames the camera on that part of
 * the board. Mounts with a Framer Motion slide/fade.
 */
export function ConfigPanel() {
  const reduced = useReducedMotion()
  const price = useConfigurator(selectPrice)
  const colorwayId = useConfigurator((s) => s.colorwayId)
  const setColorway = useConfigurator((s) => s.setColorway)
  const switchTypeId = useConfigurator((s) => s.switchTypeId)
  const setSwitchType = useConfigurator((s) => s.setSwitchType)
  const layout = useConfigurator((s) => s.layout)
  const setLayout = useConfigurator((s) => s.setLayout)
  const setActiveCategory = useConfigurator((s) => s.setActiveCategory)

  return (
    <motion.aside
      initial={reduced ? false : { opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Keyboard configurator"
      className="pointer-events-auto absolute right-4 top-4 bottom-4 z-10 flex w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/70 shadow-2xl shadow-black/50 backdrop-blur-xl"
    >
      <header className="border-b border-white/10 px-6 py-5">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-white/40">
          Forge
        </p>
        <h2 className="mt-1 text-lg font-semibold text-white">Design your board</h2>
      </header>

      <div className="flex flex-1 flex-col gap-7 overflow-y-auto px-6 py-6">
        <OptionGroup
          label="Presets"
          hint="Curated full builds — one click applies everything."
          onActivate={() => setActiveCategory('presets')}
        >
          <PresetPicker />
        </OptionGroup>

        <OptionGroup
          label="Case colour"
          hint="Pick a preset or dial in your own."
          onActivate={() => setActiveCategory('case')}
        >
          <ColorControl />
        </OptionGroup>

        <OptionGroup
          label="Case material"
          hint="Changes how the shell catches light."
          onActivate={() => setActiveCategory('case')}
        >
          <MaterialControl />
        </OptionGroup>

        <OptionGroup
          label="Keycap colourway"
          hint="Base and accent keycap colours."
          onActivate={() => setActiveCategory('keycaps')}
        >
          <div className="grid grid-cols-5 gap-1" role="group" aria-label="Keycap colourway">
            {COLORWAY_LIST.map((colorway) => (
              <SwatchButton
                key={colorway.id}
                name={colorway.name}
                baseColor={colorway.baseColor}
                accentColor={colorway.accentColor}
                active={colorway.id === colorwayId}
                onClick={() => setColorway(colorway.id)}
              />
            ))}
          </div>
        </OptionGroup>

        <OptionGroup
          label="Switch type"
          hint="Sets the feel — and the board's accent glow."
          onActivate={() => setActiveCategory('switch')}
        >
          <OptionButtons
            ariaLabel="Switch type"
            items={SWITCH_TYPE_LIST.map((s) => ({ id: s.id, name: s.name, swatch: s.accentColor }))}
            value={switchTypeId}
            onChange={setSwitchType}
          />
        </OptionGroup>

        <OptionGroup
          label="Layout"
          hint="Board size — swaps live in the scene."
          onActivate={() => setActiveCategory('layout')}
        >
          <OptionButtons
            ariaLabel="Layout"
            columns={3}
            items={LAYOUTS.map((l) => ({ id: l.id, name: l.name }))}
            value={layout}
            onChange={setLayout}
          />
        </OptionGroup>
      </div>

      <footer className="flex items-center justify-between border-t border-white/10 px-6 py-5">
        <span className="text-xs uppercase tracking-[0.16em] text-white/40">Est. price</span>
        <PriceTag price={price} />
      </footer>
    </motion.aside>
  )
}
