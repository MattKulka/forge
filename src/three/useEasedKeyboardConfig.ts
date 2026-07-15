import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import type { KeyboardConfig } from './keyboardConfig'

/** Damping rate for colour/material easing — settles in ~0.45s. */
const EASE_LAMBDA = 6
/** Per-channel (0–255) settle threshold. */
const COLOR_EPS = 0.5
/** Scalar (roughness/metalness/…) settle threshold. */
const SCALAR_EPS = 2e-3

type Rgb = [number, number, number]

/** The colour fields eased channel-by-channel. */
const COLOR_KEYS = [
  'caseColor',
  'plateColor',
  'keycapColor',
  'accentColor',
  'switchAccentColor',
] as const satisfies readonly (keyof KeyboardConfig)[]

/** The scalar PBR fields eased numerically. */
const SCALAR_KEYS = [
  'caseRoughness',
  'caseMetalness',
  'caseClearcoat',
  'caseClearcoatRoughness',
] as const satisfies readonly (keyof KeyboardConfig)[]

type ColorKey = (typeof COLOR_KEYS)[number]
type ScalarKey = (typeof SCALAR_KEYS)[number]

interface Buffer {
  colors: Record<ColorKey, Rgb>
  scalars: Record<ScalarKey, number>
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

function bufferFrom(config: KeyboardConfig): Buffer {
  return {
    colors: {
      caseColor: hexToRgb(config.caseColor),
      plateColor: hexToRgb(config.plateColor),
      keycapColor: hexToRgb(config.keycapColor),
      accentColor: hexToRgb(config.accentColor),
      switchAccentColor: hexToRgb(config.switchAccentColor),
    },
    scalars: {
      caseRoughness: config.caseRoughness,
      caseMetalness: config.caseMetalness,
      caseClearcoat: config.caseClearcoat,
      caseClearcoatRoughness: config.caseClearcoatRoughness,
    },
  }
}

/** Compose the display config from an eased buffer + the (snapped) target's non-eased fields. */
function compose(buffer: Buffer, target: KeyboardConfig): KeyboardConfig {
  return {
    layout: target.layout,
    keycapMaterial: target.keycapMaterial,
    caseColor: rgbToHex(buffer.colors.caseColor),
    plateColor: rgbToHex(buffer.colors.plateColor),
    keycapColor: rgbToHex(buffer.colors.keycapColor),
    accentColor: rgbToHex(buffer.colors.accentColor),
    switchAccentColor: rgbToHex(buffer.colors.switchAccentColor),
    caseRoughness: buffer.scalars.caseRoughness,
    caseMetalness: buffer.scalars.caseMetalness,
    caseClearcoat: buffer.scalars.caseClearcoat,
    caseClearcoatRoughness: buffer.scalars.caseClearcoatRoughness,
  }
}

/**
 * Eases a target {@link KeyboardConfig} so that colour and material changes
 * (e.g. from applying a preset) melt smoothly into place rather than snapping.
 * The **layout** is not eased — geometry swaps instantly (there is no meaningful
 * in-between board size), but every colour and PBR scalar damps toward the target
 * each frame. Under `prefers-reduced-motion` the target is passed through
 * unchanged (instant swap).
 */
export function useEasedKeyboardConfig(
  target: KeyboardConfig,
  reducedMotion: boolean,
): KeyboardConfig {
  const [display, setDisplay] = useState(target)
  const bufferRef = useRef<Buffer>(bufferFrom(target))
  const targetRef = useRef(target)
  const targetBufferRef = useRef<Buffer>(bufferFrom(target))
  const animatingRef = useRef(false)

  useEffect(() => {
    targetRef.current = target
    targetBufferRef.current = bufferFrom(target)

    if (reducedMotion) {
      // Snap: the buffer tracks the target and the hook returns `target` directly.
      bufferRef.current = bufferFrom(target)
      animatingRef.current = false
      return
    }

    // Arm the tween; the frame loop owns publishing display updates (setState).
    // Layout (geometry) is not eased — it snaps on the next frame's compose().
    animatingRef.current = true
  }, [target, reducedMotion])

  useFrame((_, delta) => {
    if (!animatingRef.current) return

    const buffer = bufferRef.current
    const goal = targetBufferRef.current
    let settled = true

    for (const key of COLOR_KEYS) {
      const cur = buffer.colors[key]
      const dst = goal.colors[key]
      for (let i = 0; i < 3; i += 1) {
        cur[i] = MathUtils.damp(cur[i], dst[i], EASE_LAMBDA, delta)
        if (Math.abs(cur[i] - dst[i]) > COLOR_EPS) settled = false
      }
    }
    for (const key of SCALAR_KEYS) {
      buffer.scalars[key] = MathUtils.damp(buffer.scalars[key], goal.scalars[key], EASE_LAMBDA, delta)
      if (Math.abs(buffer.scalars[key] - goal.scalars[key]) > SCALAR_EPS) settled = false
    }

    if (settled) {
      bufferRef.current = bufferFrom(targetRef.current)
      animatingRef.current = false
      setDisplay(targetRef.current)
      return
    }

    setDisplay(compose(buffer, targetRef.current))
  })

  // Reduced motion bypasses easing entirely and passes the target straight through.
  return reducedMotion ? target : display
}
