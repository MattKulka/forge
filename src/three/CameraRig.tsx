import { useCallback, useEffect, useRef, useState } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useReducedMotion } from '../hooks/useReducedMotion'

/** Delay before auto-rotation resumes after the user stops interacting. */
const RESUME_DELAY_MS = 3000

/**
 * Orbit controls with sensible product-viewer limits: no floor flip, no pan,
 * clamped zoom, damping, and idle auto-rotation that pauses on interaction and
 * resumes after a delay. Auto-rotation is disabled under `prefers-reduced-motion`.
 */
export function CameraRig() {
  const reducedMotion = useReducedMotion()
  // `paused` tracks active interaction; auto-rotate is derived so reduced-motion
  // can veto it without a state-syncing effect.
  const [paused, setPaused] = useState(false)
  const autoRotate = !paused && !reducedMotion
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
    setPaused(true)
  }, [clearTimer])

  const handleEnd = useCallback(() => {
    clearTimer()
    timer.current = setTimeout(() => setPaused(false), RESUME_DELAY_MS)
  }, [clearTimer])

  return (
    <OrbitControls
      makeDefault
      target={[0, 0.15, 0]}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={2.2}
      maxDistance={7}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2 - 0.05}
      autoRotate={autoRotate}
      autoRotateSpeed={0.6}
      onStart={handleStart}
      onEnd={handleEnd}
    />
  )
}
