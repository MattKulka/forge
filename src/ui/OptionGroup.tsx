import type { ReactNode } from 'react'

export interface OptionGroupProps {
  /** Section label, shown as an eyebrow heading above the controls. */
  label: string
  /** Optional short caption under the label. */
  hint?: string
  /** Optional trailing content (e.g. the current value), right-aligned. */
  aside?: ReactNode
  /**
   * Fired when the user focuses or interacts with this section, so the panel can
   * set the active configurator category (which drives the camera framing).
   */
  onActivate?: () => void
  children: ReactNode
}

/** A labelled section of the config panel. */
export function OptionGroup({ label, hint, aside, onActivate, children }: OptionGroupProps) {
  return (
    <section
      className="flex flex-col gap-3"
      onFocusCapture={onActivate}
      onPointerDownCapture={onActivate}
    >
      <header className="flex items-baseline justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-zinc-500 dark:text-white/50">
            {label}
          </h3>
          {hint ? <p className="text-xs text-zinc-500 dark:text-white/40">{hint}</p> : null}
        </div>
        {aside ? <div className="text-xs text-zinc-600 dark:text-white/60">{aside}</div> : null}
      </header>
      {children}
    </section>
  )
}
