import { useProgress } from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'

/**
 * A tasteful DOM overlay shown while scene assets load. Uses drei's global
 * `useProgress` store, so it lives outside the Canvas as a sibling overlay and
 * fades out cleanly once loading completes.
 */
export function Loader() {
  const { active, progress } = useProgress()
  const pct = Math.min(100, Math.round(progress))

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="forge-loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0a0a0b]"
        >
          <div className="flex w-56 flex-col items-center gap-4">
            <span className="text-sm font-medium uppercase tracking-[0.5em] text-neutral-300">
              Forge
            </span>
            <div className="h-px w-full overflow-hidden rounded-full bg-neutral-800">
              <motion.div
                className="h-full bg-gradient-to-r from-neutral-500 to-neutral-200"
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              />
            </div>
            <span className="font-mono text-xs tabular-nums text-neutral-500">{pct}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
