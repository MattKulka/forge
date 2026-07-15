import { useEffect } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const format = (value: number) => currency.format(Math.round(value))

export interface PriceTagProps {
  /** Target price in whole dollars. */
  price: number
}

/**
 * The live price in the panel footer. A {@link useMotionValue} tweens toward the
 * target price and {@link useTransform} formats each frame's value as rounded USD,
 * so the number rolls smoothly on change (driven outside React state — no
 * per-frame re-render). Under `prefers-reduced-motion` the value snaps instantly.
 */
export function PriceTag({ price }: PriceTagProps) {
  const reducedMotion = useReducedMotion()
  const count = useMotionValue(price)
  const text = useTransform(count, (value) => format(value))

  useEffect(() => {
    if (reducedMotion) {
      count.set(price)
      return
    }
    const controls = animate(count, price, {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    })
    return () => controls.stop()
  }, [price, reducedMotion, count])

  return (
    <span
      data-testid="price"
      className="text-xl font-semibold tabular-nums text-zinc-900 dark:text-white"
    >
      {/* The rolling value is decorative; screen readers announce only the
          settled price via the visually-hidden live region below. */}
      <motion.span aria-hidden>{text}</motion.span>
      <span className="sr-only" aria-live="polite">
        {format(price)}
      </span>
    </span>
  )
}
