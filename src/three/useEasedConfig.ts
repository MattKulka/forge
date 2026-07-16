import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'

/**
 * Generic per-frame easing for a plain config object.
 *
 * Given a `target` config, a set of **colour** keys (each a `#rrggbb` string) and
 * a set of **scalar** keys (each a number), this eases those fields toward the
 * target every frame so preset/option swaps melt rather than snap. Every other
 * field on the config is passed through unchanged (geometry-like discrete fields
 * — layout, size, handle — swap instantly, there is no meaningful in-between).
 * Under `prefers-reduced-motion` the target is returned directly (instant swap).
 *
 * This is the product-agnostic core extracted from the keyboard's eased config,
 * so every product (keyboard, mug, …) shares one damping implementation.
 *
 * Performance: the `colorKeys`/`scalarKeys` arrays are expected to be stable
 * module constants. The frame loop iterates those arrays and mutates fixed RGB
 * buffers in place — no per-frame allocation.
 */

/** Damping rate for colour/scalar easing — settles in ~0.45s. */
const EASE_LAMBDA = 6
/** Per-channel (0–255) settle threshold. */
const COLOR_EPS = 0.5
/** Scalar settle threshold. */
const SCALAR_EPS = 2e-3

type Rgb = [number, number, number]

/** Keys of `T` whose value is a string (colour hex fields, eased channel-by-channel). */
export type ColorKey<T> = { [K in keyof T]-?: T[K] extends string ? K : never }[keyof T]
/** Keys of `T` whose value is a number (scalar PBR fields, eased numerically). */
export type ScalarKey<T> = { [K in keyof T]-?: T[K] extends number ? K : never }[keyof T]

interface EaseBuffer {
  colors: Record<string, Rgb>
  scalars: Record<string, number>
}

function hexToRgb(hex: string): Rgb {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return [0, 0, 0]
  const num = Number.parseInt(match[1], 16)
  return [(num >> 16) & 0xff, (num >> 8) & 0xff, num & 0xff]
}

const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v)))

function rgbToHex([r, g, b]: Rgb): string {
  return `#${((clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b)).toString(16).padStart(6, '0')}`
}

function bufferFrom<T>(
  target: T,
  colorKeys: readonly ColorKey<T>[],
  scalarKeys: readonly ScalarKey<T>[],
): EaseBuffer {
  const colors: Record<string, Rgb> = {}
  for (const key of colorKeys) colors[key as string] = hexToRgb(target[key] as string)
  const scalars: Record<string, number> = {}
  for (const key of scalarKeys) scalars[key as string] = target[key] as number
  return { colors, scalars }
}

/** Compose the display config: target's fields, with eased colour/scalar fields overwritten. */
function compose<T>(
  target: T,
  buffer: EaseBuffer,
  colorKeys: readonly ColorKey<T>[],
  scalarKeys: readonly ScalarKey<T>[],
): T {
  const out = { ...target }
  for (const key of colorKeys) out[key] = rgbToHex(buffer.colors[key as string]) as T[ColorKey<T>]
  for (const key of scalarKeys) out[key] = buffer.scalars[key as string] as T[ScalarKey<T>]
  return out
}

export function useEasedConfig<T>(
  target: T,
  colorKeys: readonly ColorKey<T>[],
  scalarKeys: readonly ScalarKey<T>[],
  reducedMotion: boolean,
): T {
  const [display, setDisplay] = useState(target)
  const bufferRef = useRef<EaseBuffer>(bufferFrom(target, colorKeys, scalarKeys))
  const targetRef = useRef(target)
  const goalRef = useRef<EaseBuffer>(bufferFrom(target, colorKeys, scalarKeys))
  const animatingRef = useRef(false)

  useEffect(() => {
    targetRef.current = target
    goalRef.current = bufferFrom(target, colorKeys, scalarKeys)

    if (reducedMotion) {
      // Snap: the buffer tracks the target and the hook returns `target` directly.
      bufferRef.current = bufferFrom(target, colorKeys, scalarKeys)
      animatingRef.current = false
      return
    }

    // Arm the tween; the frame loop owns publishing display updates (setState).
    // Non-eased (geometry) fields snap on the next frame's compose().
    animatingRef.current = true
  }, [target, colorKeys, scalarKeys, reducedMotion])

  useFrame((_, delta) => {
    if (!animatingRef.current) return

    const buffer = bufferRef.current
    const goal = goalRef.current
    let settled = true

    for (const key of colorKeys) {
      const cur = buffer.colors[key as string]
      const dst = goal.colors[key as string]
      for (let i = 0; i < 3; i += 1) {
        cur[i] = MathUtils.damp(cur[i], dst[i], EASE_LAMBDA, delta)
        if (Math.abs(cur[i] - dst[i]) > COLOR_EPS) settled = false
      }
    }
    for (const key of scalarKeys) {
      const k = key as string
      buffer.scalars[k] = MathUtils.damp(buffer.scalars[k], goal.scalars[k], EASE_LAMBDA, delta)
      if (Math.abs(buffer.scalars[k] - goal.scalars[k]) > SCALAR_EPS) settled = false
    }

    if (settled) {
      bufferRef.current = bufferFrom(targetRef.current, colorKeys, scalarKeys)
      animatingRef.current = false
      setDisplay(targetRef.current)
      return
    }

    setDisplay(compose(targetRef.current, buffer, colorKeys, scalarKeys))
  })

  // Reduced motion bypasses easing entirely and passes the target straight through.
  return reducedMotion ? target : display
}
