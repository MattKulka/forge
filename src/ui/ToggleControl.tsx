/**
 * A generic accessible on/off switch for a boolean product option (the `toggle`
 * control kind). It reuses the visual language of {@link ThemeToggle} — a pill
 * track with a sliding knob — and pairs it with a live On/Off status label so the
 * state reads at a glance in the config panel.
 *
 * Accessibility: it is a real `role="switch"` `<button>`, so `aria-checked`
 * reflects the state and the native button semantics make it keyboard-operable
 * (Space **and** Enter both fire the click that toggles it) with a visible focus
 * ring — no custom key handling required.
 */
export interface ToggleControlProps {
  /** Accessible name for the switch (e.g. the category label, "Light"). */
  label: string
  checked: boolean
  onChange: (next: boolean) => void
  /** Status text shown when on (default "On"). */
  onLabel?: string
  /** Status text shown when off (default "Off"). */
  offLabel?: string
}

export function ToggleControl({
  label,
  checked,
  onChange,
  onLabel = 'On',
  offLabel = 'Off',
}: ToggleControlProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span
        className={`text-sm font-medium transition-colors ${
          checked ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-white/45'
        }`}
      >
        {checked ? onLabel : offLabel}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        title={checked ? `Turn ${label.toLowerCase()} off` : `Turn ${label.toLowerCase()} on`}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-zinc-950 ${
          checked
            ? 'border-amber-400/60 bg-amber-400/25 dark:border-amber-300/50 dark:bg-amber-300/20'
            : 'border-black/10 bg-black/[0.06] dark:border-white/15 dark:bg-white/10'
        }`}
      >
        <span
          aria-hidden
          className={`flex h-6 w-6 items-center justify-center rounded-full bg-white text-[0.72rem] shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-zinc-800 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        >
          {checked ? '☀' : '☾'}
        </span>
      </button>
    </div>
  )
}
