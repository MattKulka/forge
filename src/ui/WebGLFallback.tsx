/**
 * Graceful fallback shown when WebGL is unavailable (old browser, disabled GPU,
 * blocked context). Instead of crashing on `<Canvas>` mount, we present a
 * tasteful message and the configurator's feature list. Themed for light and
 * dark to match the rest of the UI. Copy is product-agnostic (the app configures
 * a keyboard, a mug and a desk lamp).
 */
const FEATURES = [
  'Real-time 3D preview with studio lighting',
  'Configure a keyboard, a coffee mug or a desk lamp',
  'Custom colours, materials, finishes and curated presets',
  'Live pricing and one-click build screenshots',
]

export function WebGLFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-zinc-100 px-6 text-zinc-900 dark:bg-[#0a0a0b] dark:text-white">
      <div className="w-full max-w-md rounded-2xl border border-black/10 bg-white/70 p-8 shadow-xl shadow-black/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/70 dark:shadow-2xl dark:shadow-black/50">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-zinc-500 dark:text-white/40">
          Forge
        </p>
        <h1 className="mt-2 text-2xl font-semibold">3D preview unavailable</h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-white/60">
          Your browser or device doesn&rsquo;t support WebGL, which Forge needs to render its
          interactive 3D products. Try a recent version of Chrome, Edge, Firefox or Safari with
          hardware acceleration enabled.
        </p>

        <ul className="mt-6 flex flex-col gap-2.5">
          {FEATURES.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-white/70"
            >
              <span
                aria-hidden
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400 dark:bg-white/40"
              />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
