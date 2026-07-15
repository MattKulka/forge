import { useEffect, useRef, useState } from 'react'
import { animate, motion, useDragControls, useMotionValue } from 'framer-motion'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { COLORWAY_LIST, LAYOUTS, SWITCH_TYPE_LIST } from '../config/options'
import { selectPrice, useConfigurator } from '../store/useConfigurator'
import { ColorControl } from './ColorControl'
import { ExportButton } from './ExportButton'
import { MaterialControl } from './MaterialControl'
import { OptionButtons } from './OptionButtons'
import { OptionGroup } from './OptionGroup'
import { PresetPicker } from './PresetPicker'
import { PriceTag } from './PriceTag'
import { RadioGroup } from './RadioGroup'
import { SwatchTile } from './SwatchTile'
import { ThemeToggle } from './ThemeToggle'

/**
 * The configurator's control sections (Presets → Layout), shared by the desktop
 * side panel and the mobile bottom sheet. Interacting with a section sets the
 * active configurator category, which re-frames the camera on that part of the
 * board.
 */
function ConfigSections() {
  const colorwayId = useConfigurator((s) => s.colorwayId)
  const setColorway = useConfigurator((s) => s.setColorway)
  const switchTypeId = useConfigurator((s) => s.switchTypeId)
  const setSwitchType = useConfigurator((s) => s.setSwitchType)
  const layout = useConfigurator((s) => s.layout)
  const setLayout = useConfigurator((s) => s.setLayout)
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
        <RadioGroup
          ariaLabel="Keycap colourway"
          items={COLORWAY_LIST}
          value={colorwayId}
          onChange={setColorway}
          className="grid gap-1"
          // Columns derived from the option count, so the grid can never mis-wrap
          // when a colourway is added or removed.
          style={{ gridTemplateColumns: `repeat(${COLORWAY_LIST.length}, minmax(0, 1fr))` }}
          optionClassName={() =>
            'rounded-lg p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-black/60'
          }
          renderOption={(colorway, active) => (
            <SwatchTile
              name={colorway.name}
              baseColor={colorway.baseColor}
              accentColor={colorway.accentColor}
              active={active}
            />
          )}
        />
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
    </>
  )
}

/** The fixed right-side glass panel used on desktop (>= md). */
function DesktopPanel() {
  const reduced = useReducedMotion()
  const price = useConfigurator(selectPrice)

  return (
    <motion.aside
      initial={reduced ? false : { opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Keyboard configurator"
      className="pointer-events-auto absolute right-4 top-4 bottom-4 z-10 flex w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-black/10 bg-white/70 shadow-xl shadow-black/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/70 dark:shadow-2xl dark:shadow-black/50"
    >
      <header className="flex items-start justify-between gap-3 border-b border-black/10 px-6 py-5 dark:border-white/10">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-zinc-500 dark:text-white/40">
            Forge
          </p>
          <h2 className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">
            Design your board
          </h2>
        </div>
        <ThemeToggle />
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
  )
}

/** How much of the sheet stays on screen when collapsed if measuring fails. */
const PEEK_FALLBACK = 104

/**
 * The mobile (< md) configurator: a bottom sheet that collapses to a peek
 * (drag handle + title + live price + theme toggle) and expands to reveal all
 * controls. Draggable via the handle (Framer Motion), with `prefers-reduced-motion`
 * honored (instant show/hide, no drag). It never covers the full screen when
 * collapsed, so the canvas stays orbit/pinch-able above it.
 */
function MobileSheet() {
  const reduced = useReducedMotion()
  const price = useConfigurator(selectPrice)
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
      aria-label="Keyboard configurator"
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
              Design your board
            </span>
          </button>
          <div className="flex items-center gap-3">
            <PriceTag price={price} />
            <ThemeToggle />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-7 overflow-y-auto border-t border-black/5 px-5 pb-6 pt-5 dark:border-white/5">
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
