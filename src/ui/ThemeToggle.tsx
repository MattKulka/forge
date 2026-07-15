import { useConfigurator } from '../store/useConfigurator'

/**
 * An accessible light/dark switch for the surrounding UI. Flips `theme` in the
 * store (an effect in `App` applies the `dark` class on `<html>` and persists to
 * `localStorage`). The 3D studio scene is unaffected — only the DOM UI themes.
 *
 * Implemented as a `role="switch"` button: `aria-checked` reflects dark mode and
 * the knob slides between a sun (light) and moon (dark) glyph.
 */
export function ThemeToggle() {
  const theme = useConfigurator((s) => s.theme)
  const setTheme = useConfigurator((s) => s.setTheme)
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-black/10 bg-black/[0.06] p-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-white/15 dark:bg-white/10 dark:focus-visible:ring-white dark:focus-visible:ring-offset-zinc-950"
    >
      <span
        aria-hidden
        className={`flex h-6 w-6 items-center justify-center rounded-full bg-white text-[0.72rem] shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-zinc-800 ${
          isDark ? 'translate-x-5' : 'translate-x-0'
        }`}
      >
        {isDark ? '☽' : '☀'}
      </span>
    </button>
  )
}
