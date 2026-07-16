import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useDragControls, useMotionValue } from 'framer-motion'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { selectActiveProduct, selectPrice, useConfigurator } from '../store/useConfigurator'
import { CategoryControl } from './CategoryControl'
import { ExportButton } from './ExportButton'
import { OptionGroup } from './OptionGroup'
import { PresetPicker } from './PresetPicker'
import { PriceTag } from './PriceTag'
import { ProductSwitcher } from './ProductSwitcher'
import { ThemeToggle } from './ThemeToggle'

/** A left/right chevron glyph for the collapse/expand affordances. */
function ChevronIcon({
  direction,
  className = '',
}: {
  direction: 'left' | 'right'
  className?: string
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={direction === 'right' ? 'm9 6 6 6-6 6' : 'm15 6-6 6 6 6'} />
    </svg>
  )
}

/**
 * The configurator's control sections, shared by the desktop side panel and the
 * mobile bottom sheet. Presets are rendered first (not a category), then the active
 * product's categories are mapped generically to controls. Interacting with a
 * section sets the active configurator category, which re-frames the camera on that
 * part of the model.
 */
function ConfigSections() {
  const categories = useConfigurator((s) => selectActiveProduct(s).categories)
  const setActiveCategory = useConfigurator((s) => s.setActiveCategory)

  return (
    <>
      <OptionGroup
        label="Presets"
        hint="Curated full builds — one click applies everything."
        onActivate={() => setActiveCategory('presets')}
      >
        <PresetPicker />
      </OptionGroup>

      {categories.map((category) => (
        <OptionGroup
          key={category.id}
          label={category.label}
          hint={category.hint}
          onActivate={() => setActiveCategory(category.id)}
        >
          <CategoryControl category={category} />
        </OptionGroup>
      ))}
    </>
  )
}

const PANEL_COLLAPSED_KEY = 'forge-panel-collapsed'
/** Off-canvas x offset (px) the desktop panel slides to when collapsed. */
const PANEL_HIDDEN_X = 384

function readCollapsed(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(PANEL_COLLAPSED_KEY) === 'true'
  } catch {
    return false
  }
}

function persistCollapsed(collapsed: boolean) {
  try {
    window.localStorage.setItem(PANEL_COLLAPSED_KEY, String(collapsed))
  } catch {
    // Ignore storage access errors (private mode, disabled cookies).
  }
}

/**
 * The fixed right-side glass panel used on desktop (>= md). Collapses off-canvas to
 * a slim expand rail (showing the live price), freeing the whole canvas for
 * interaction; expands back to the full panel. Framer Motion drives the slide,
 * with `prefers-reduced-motion` honoured (instant, no slide) and the collapsed
 * state persisted to `localStorage`.
 */
function DesktopPanel() {
  const reduced = useReducedMotion()
  const price = useConfigurator(selectPrice)
  const productName = useConfigurator((s) => selectActiveProduct(s).name)
  const [collapsed, setCollapsed] = useState(readCollapsed)

  useEffect(() => {
    persistCollapsed(collapsed)
  }, [collapsed])

  return (
    <>
      <motion.aside
        // `inert` when collapsed removes the (off-canvas) panel from pointer
        // events, the tab order AND the accessibility tree in one attribute —
        // so keyboard focus can't escape into the hidden controls.
        inert={collapsed || undefined}
        initial={reduced ? false : { opacity: 0, x: 32 }}
        animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? PANEL_HIDDEN_X : 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        aria-label={`${productName} configurator`}
        className="pointer-events-auto absolute right-4 top-4 bottom-4 z-10 flex w-[20rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-black/10 bg-white/70 shadow-xl shadow-black/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/70 dark:shadow-2xl dark:shadow-black/50"
      >
        <header className="flex flex-col gap-4 border-b border-black/10 px-6 py-5 dark:border-white/10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-zinc-500 dark:text-white/40">
                Forge
              </p>
              <h2 className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
                Design your {productName.toLowerCase()}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse configurator"
                title="Collapse panel"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-black/10 text-zinc-500 transition hover:bg-black/[0.05] hover:text-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-white/15 dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-zinc-950"
              >
                <ChevronIcon direction="right" className="h-4 w-4" />
              </button>
            </div>
          </div>
          <ProductSwitcher />
        </header>

        <div className="flex flex-1 flex-col gap-7 overflow-y-auto px-6 py-6">
          <ConfigSections />
        </div>

        <footer className="flex flex-col gap-4 border-t border-black/10 px-6 py-5 dark:border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.16em] text-zinc-500 dark:text-white/40">
              Est. price
            </span>
            <PriceTag price={price} />
          </div>
          <ExportButton className="w-full" />
        </footer>
      </motion.aside>

      <AnimatePresence>
        {collapsed && (
          <motion.button
            key="expand-rail"
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand configurator"
            title="Expand panel"
            initial={reduced ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
            transition={reduced ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto absolute right-4 top-4 z-10 flex items-center gap-2.5 rounded-2xl border border-black/10 bg-white/70 px-3.5 py-3 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:bg-white/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-white/10 dark:bg-zinc-950/70 dark:shadow-2xl dark:shadow-black/50 dark:hover:bg-zinc-900/80 dark:focus-visible:ring-white dark:focus-visible:ring-offset-zinc-950"
          >
            <ChevronIcon direction="left" className="h-4 w-4 text-zinc-500 dark:text-white/60" />
            <span className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-white/40">
              Forge
            </span>
            <PriceTag price={price} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}

/** How much of the sheet stays on screen when collapsed if measuring fails. */
const PEEK_FALLBACK = 104

/**
 * The mobile (< md) configurator: a bottom sheet that collapses to a peek
 * (drag handle + title + product switcher + live price + theme toggle) and expands
 * to reveal all controls. Draggable via the handle (Framer Motion), with
 * `prefers-reduced-motion` honored (instant show/hide, no drag). It never covers
 * the full screen when collapsed, so the canvas stays orbit/pinch-able above it.
 */
function MobileSheet() {
  const reduced = useReducedMotion()
  const price = useConfigurator(selectPrice)
  const productName = useConfigurator((s) => selectActiveProduct(s).name)
  const [expanded, setExpanded] = useState(false)
  const [collapsedY, setCollapsedY] = useState(480)
  const sheetRef = useRef<HTMLDivElement>(null)
  const peekRef = useRef<HTMLDivElement>(null)
  const dragControls = useDragControls()
  const y = useMotionValue(0)

  // Slide the sheet down by exactly (sheet height − peek height) when collapsed,
  // so the divider between the peek and the controls lands at the viewport edge.
  useEffect(() => {
    const measure = () => {
      const sheetH = sheetRef.current?.offsetHeight ?? 0
      const peekH = peekRef.current?.offsetHeight ?? PEEK_FALLBACK
      setCollapsedY(Math.max(sheetH - peekH, 0))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // Snap toward the current state. Reduced motion jumps instantly (no slide).
  useEffect(() => {
    const target = expanded ? 0 : collapsedY
    if (reduced) {
      y.set(target)
      return
    }
    const controls = animate(y, target, { type: 'spring', stiffness: 320, damping: 36 })
    return () => controls.stop()
  }, [expanded, collapsedY, reduced, y])

  return (
    <motion.aside
      ref={sheetRef}
      style={{ y }}
      drag={reduced ? false : 'y'}
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={{ top: 0, bottom: collapsedY }}
      dragElastic={0.05}
      onDragEnd={(_event, info) => {
        const goExpand =
          info.velocity.y < -400 ? true : info.velocity.y > 400 ? false : y.get() < collapsedY / 2
        setExpanded(goExpand)
        // Snap to the detent imperatively: a sub-threshold drag leaves `expanded`
        // unchanged, so the state-keyed effect wouldn't re-run and the sheet would
        // rest wherever the drag ended. Always animate to the resolved target.
        animate(y, goExpand ? 0 : collapsedY, { type: 'spring', stiffness: 320, damping: 36 })
      }}
      aria-label={`${productName} configurator`}
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-10 flex max-h-[85vh] flex-col rounded-t-3xl border-t border-black/10 bg-white/80 shadow-2xl shadow-black/20 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/85 dark:shadow-black/60"
    >
      <div ref={peekRef} className="shrink-0">
        <div
          onPointerDown={(event) => {
            if (!reduced) dragControls.start(event)
          }}
          className="cursor-grab touch-none select-none px-5 pb-1 pt-3 active:cursor-grabbing"
        >
          <div
            aria-hidden
            className="mx-auto h-1.5 w-10 rounded-full bg-black/15 dark:bg-white/20"
          />
        </div>
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-label={expanded ? 'Collapse configurator' : 'Expand configurator'}
            className="flex flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-white"
          >
            <span className="text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-zinc-500 dark:text-white/40">
              Forge
            </span>
            <span className="text-base font-semibold text-zinc-900 dark:text-white">
              Design your {productName.toLowerCase()}
            </span>
          </button>
          <div className="flex items-center gap-3">
            <PriceTag price={price} />
            <ThemeToggle />
          </div>
        </div>
        <div className="px-5 pb-3">
          <ProductSwitcher />
        </div>
      </div>

      <div
        // Below-the-fold controls are off-screen when the sheet is collapsed;
        // `inert` keeps keyboard focus from tabbing into them.
        inert={!expanded || undefined}
        className="flex flex-1 flex-col gap-7 overflow-y-auto border-t border-black/5 px-5 pb-6 pt-5 dark:border-white/5"
      >
        <ConfigSections />
        <ExportButton className="w-full" />
      </div>
    </motion.aside>
  )
}

/**
 * Responsive configurator UI: a fixed right-side glass panel on desktop, a
 * draggable bottom sheet on mobile. The breakpoint mirrors Tailwind's `md`.
 */
export function ConfigPanel() {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  return isDesktop ? <DesktopPanel /> : <MobileSheet />
}
