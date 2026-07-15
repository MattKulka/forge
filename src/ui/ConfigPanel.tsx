import { motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { selectPrice, useConfigurator } from '../store/useConfigurator'
import { ColorControl } from './ColorControl'
import { MaterialControl } from './MaterialControl'
import { OptionGroup } from './OptionGroup'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

/**
 * The configurator side panel: a fixed, glassy column overlaid on the 3D scene.
 * Holds the case colour and material controls (keycap/switch sections arrive in
 * M3) and a live price footer. Mounts with a Framer Motion slide/fade.
 */
export function ConfigPanel() {
  const reduced = useReducedMotion()
  const price = useConfigurator(selectPrice)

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
        <OptionGroup label="Case colour" hint="Pick a preset or dial in your own.">
          <ColorControl />
        </OptionGroup>

        <OptionGroup label="Case material" hint="Changes how the shell catches light.">
          <MaterialControl />
        </OptionGroup>
      </div>

      <footer className="flex items-center justify-between border-t border-white/10 px-6 py-5">
        <span className="text-xs uppercase tracking-[0.16em] text-white/40">Est. price</span>
        <span className="text-xl font-semibold tabular-nums text-white">
          {currency.format(price)}
        </span>
      </footer>
    </motion.aside>
  )
}
