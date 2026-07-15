/**
 * A tiny store that exposes a live handle to the R3F renderer to DOM UI that
 * lives *outside* the `<Canvas>` (e.g. the export button). An in-Canvas bridge
 * component publishes `{ gl, scene, camera }` on mount and clears it on unmount,
 * so the handle works in production builds (no reliance on the DEV-only
 * `window.__r3f`). Consumers can gate on `handle == null` to disable actions
 * until the renderer is ready.
 */
import { create } from 'zustand'
import type { Camera, Scene, WebGLRenderer } from 'three'

export interface RendererHandle {
  gl: WebGLRenderer
  scene: Scene
  camera: Camera
}

interface RendererStore {
  handle: RendererHandle | null
  setHandle: (handle: RendererHandle | null) => void
}

export const useRenderer = create<RendererStore>((set) => ({
  handle: null,
  setHandle: (handle) => set({ handle }),
}))
