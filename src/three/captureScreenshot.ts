import type { RendererHandle } from './rendererStore'

/**
 * Render the current build to a PNG and trigger a client-side download. No
 * upload — purely local.
 *
 * The scene may render on-demand, so we force a fresh `gl.render(scene, camera)`
 * right before reading the backbuffer; combined with the canvas'
 * `preserveDrawingBuffer: true` (set in {@link Scene}) this guarantees
 * `toDataURL` returns the current frame rather than a cleared/blank buffer. Only
 * the WebGL canvas is captured, so the DOM config panel is naturally excluded.
 *
 * @returns the PNG data URL (also useful for tests / headless verification).
 */
export function captureScreenshot(handle: RendererHandle, filename = 'forge-build.png'): string {
  const { gl, scene, camera } = handle

  // Force a fresh frame so the backbuffer we read is the current build.
  gl.render(scene, camera)
  const dataUrl = gl.domElement.toDataURL('image/png')

  const link = document.createElement('a')
  link.href = dataUrl
  link.download = filename
  // Firefox requires the anchor to be in the document for a synthetic click.
  document.body.appendChild(link)
  link.click()
  link.remove()

  return dataUrl
}
