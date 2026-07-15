import { captureScreenshot } from '../three/captureScreenshot'
import { useRenderer } from '../three/rendererStore'

/**
 * "Save your build" — renders the current 3D build to a PNG and downloads it
 * client-side. Disabled until the R3F renderer handle is published (see
 * {@link RendererBridge}), so it never fires against a missing canvas.
 */
export function ExportButton({ className = '' }: { className?: string }) {
  const handle = useRenderer((s) => s.handle)

  return (
    <button
      type="button"
      disabled={handle == null}
      onClick={() => {
        if (handle) captureScreenshot(handle)
      }}
      className={`flex items-center justify-center gap-2 rounded-lg border border-zinc-900/80 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/20 dark:bg-white dark:text-zinc-900 dark:hover:bg-white/90 dark:focus-visible:ring-white dark:focus-visible:ring-offset-zinc-950 ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 21h14" />
      </svg>
      Save your build
    </button>
  )
}
