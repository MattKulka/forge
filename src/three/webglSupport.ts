/**
 * Best-effort detection of WebGL availability. Creates a throwaway canvas and
 * tries to acquire a `webgl2`/`webgl` context. Returns `false` on any failure
 * (no DOM, blocked context, thrown error) so callers can render a graceful
 * fallback instead of mounting the R3F `<Canvas>` and crashing.
 */
export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    if (gl == null) return false
    // Release the probe context so we don't hold a second live GL context
    // alongside the real Canvas on context-limited browsers.
    const webgl = gl as WebGLRenderingContext
    webgl.getExtension?.('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}
