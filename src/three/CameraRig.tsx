import { useCallback, useEffect, useRef, useState } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { MathUtils, type Vector3 } from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { selectActiveFramings, useConfigurator } from '../store/useConfigurator'
import type { Framing } from '../products/types'
import { ORBIT_LIMITS } from './orbitLimits'

/**
 * Resolve the framing for a category from a product's framings: the category's own
 * framing if it has one, otherwise the product's `hero` shot. Categories such as
 * case colour / material / layout intentionally have no own framing and frame the
 * hero — matching the pre-refactor behaviour exactly.
 */
function resolveFraming(framings: Record<string, Framing>, category: string | null): Framing {
  return (category ? framings[category] : undefined) ?? framings.hero
}

/** Delay before auto-rotation resumes after the user stops interacting. */
const RESUME_DELAY_MS = 3000
/** Damping rate for the camera framing tween — settles in ~0.8s. */
const FRAME_LAMBDA = 4.5
/** Squared distance under which the tween is considered settled. */
const SETTLE_EPS = 1e-4

/** The subset of OrbitControls the framing driver reads/writes. */
interface OrbitLike {
  target: Vector3
  update: () => void
}

interface CameraFramingProps {
  activeCategory: string | null
  /** The active product's framings (keyed by category id, plus `hero`). */
  framings: Record<string, Framing>
  reducedMotion: boolean
  /** True while the user is actively dragging the controls. */
  interactingRef: React.RefObject<boolean>
  /** Reports whether a framing tween is in progress (to pause auto-rotate). */
  onFramingChange: (framing: boolean) => void
}

/**
 * Drives the camera + OrbitControls target toward the framing for the active
 * category. On a category change it damps both over ~0.8s (ease in/out) using
 * per-component {@link MathUtils.damp} — no per-frame `Vector3` allocations. It
 * yields to the user: an active drag cancels the tween so auto-framing never
 * fights manual orbiting. Under reduced motion it snaps instantly.
 */
function CameraFraming({
  activeCategory,
  framings,
  reducedMotion,
  interactingRef,
  onFramingChange,
}: CameraFramingProps) {
  // Goal position/target as flat numbers so the frame loop allocates nothing.
  const goal = useRef({ px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 })
  // `framingRef` = a tween is running; `snapRef` = reduced-motion instant jump
  // (both consumed in useFrame, so the effect never mutates camera/controls or
  // calls setState). `reportedRef` dedups the parent notification.
  const framingRef = useRef(false)
  const snapRef = useRef(false)
  const reportedRef = useRef(false)

  // Notify the parent only on a real transition (dedups per-frame calls).
  const report = useCallback(
    (value: boolean) => {
      if (reportedRef.current !== value) {
        reportedRef.current = value
        onFramingChange(value)
      }
    },
    [onFramingChange],
  )

  useEffect(() => {
    const { position, target } = resolveFraming(framings, activeCategory)
    goal.current = {
      px: position[0],
      py: position[1],
      pz: position[2],
      tx: target[0],
      ty: target[1],
      tz: target[2],
    }

    if (reducedMotion) {
      snapRef.current = true
      framingRef.current = false
      return
    }

    // Arm the tween; the frame loop owns starting/stopping (and reporting).
    snapRef.current = false
    framingRef.current = true
  }, [activeCategory, framings, reducedMotion])

  // `state.camera` / `state.controls` come from the frame callback (not a hook
  // return), so mutating them here is allowed and reads the live default controls.
  useFrame((state, delta) => {
    const controls = state.controls as unknown as OrbitLike | null
    if (!controls) return
    const camera = state.camera
    const g = goal.current

    if (snapRef.current) {
      camera.position.set(g.px, g.py, g.pz)
      controls.target.set(g.tx, g.ty, g.tz)
      controls.update()
      snapRef.current = false
      report(false)
      return
    }

    if (!framingRef.current) {
      report(false)
      return
    }
    // Never fight an active drag — hand control back to the user immediately.
    if (interactingRef.current) {
      framingRef.current = false
      report(false)
      return
    }

    report(true)
    const p = camera.position
    const t = controls.target
    p.x = MathUtils.damp(p.x, g.px, FRAME_LAMBDA, delta)
    p.y = MathUtils.damp(p.y, g.py, FRAME_LAMBDA, delta)
    p.z = MathUtils.damp(p.z, g.pz, FRAME_LAMBDA, delta)
    t.x = MathUtils.damp(t.x, g.tx, FRAME_LAMBDA, delta)
    t.y = MathUtils.damp(t.y, g.ty, FRAME_LAMBDA, delta)
    t.z = MathUtils.damp(t.z, g.tz, FRAME_LAMBDA, delta)
    controls.update()

    const dp = (p.x - g.px) ** 2 + (p.y - g.py) ** 2 + (p.z - g.pz) ** 2
    const dt = (t.x - g.tx) ** 2 + (t.y - g.ty) ** 2 + (t.z - g.tz) ** 2
    if (dp < SETTLE_EPS && dt < SETTLE_EPS) {
      framingRef.current = false
      report(false)
    }
  })

  return null
}

/**
 * Orbit controls with sensible product-viewer limits: no floor flip, no pan,
 * clamped zoom, damping, and idle auto-rotation that pauses on interaction and
 * resumes after a delay. When the active configurator category changes, the
 * camera smoothly re-frames the relevant part of the board (see
 * {@link CameraFraming}). Auto-rotation is disabled under `prefers-reduced-motion`
 * and while a framing move is running.
 */
export function CameraRig() {
  const reducedMotion = useReducedMotion()
  const activeCategory = useConfigurator((s) => s.activeCategory)
  const framings = useConfigurator(selectActiveFramings)
  // `paused` gates auto-rotate (stays true for a grace period after a drag);
  // `interacting` is the live drag flag the framing driver watches.
  const [paused, setPaused] = useState(false)
  const [framing, setFraming] = useState(false)
  const interactingRef = useRef(false)
  const autoRotate = !paused && !reducedMotion && !framing
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const handleStart = useCallback(() => {
    clearTimer()
    interactingRef.current = true
    setPaused(true)
  }, [clearTimer])

  const handleEnd = useCallback(() => {
    clearTimer()
    interactingRef.current = false
    timer.current = setTimeout(() => setPaused(false), RESUME_DELAY_MS)
  }, [clearTimer])

  return (
    <>
      <OrbitControls
        makeDefault
        target={[0, 0.15, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={ORBIT_LIMITS.minDistance}
        maxDistance={ORBIT_LIMITS.maxDistance}
        minPolarAngle={ORBIT_LIMITS.minPolarAngle}
        maxPolarAngle={ORBIT_LIMITS.maxPolarAngle}
        autoRotate={autoRotate}
        autoRotateSpeed={0.6}
        onStart={handleStart}
        onEnd={handleEnd}
      />
      <CameraFraming
        activeCategory={activeCategory}
        framings={framings}
        reducedMotion={reducedMotion}
        interactingRef={interactingRef}
        onFramingChange={setFraming}
      />
    </>
  )
}
