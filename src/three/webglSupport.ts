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
    return gl != null
  } catch {
    return false
  }
}
