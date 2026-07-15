import { useRef, type ReactNode } from 'react'

export interface RadioItem<T extends string> {
  id: T
  /** Accessible name for the option (also used as the `title`). */
  name: string
}

export interface RadioGroupProps<T extends string, I extends RadioItem<T>> {
  /** Accessible name for the whole group. */
  ariaLabel: string
  items: readonly I[]
  value: T
  onChange: (id: T) => void
  /** Classes for the `role="radiogroup"` container (e.g. the grid). */
  className?: string
  /** Inline style for the container (used to derive grid columns from the count). */
  style?: React.CSSProperties
  /** Classes for each `role="radio"` button; may vary with the active state. */
  optionClassName?: (item: I, active: boolean) => string
  /** Renders the visual contents of one option (the button chrome is provided). */
  renderOption: (item: I, active: boolean) => ReactNode
}

/**
 * A generic, accessible single-select group with proper radio semantics:
 * `role="radiogroup"` + `role="radio"`/`aria-checked`, a roving tabindex (only the
 * selected option — or the first, if none matches — is in the tab order), and
 * arrow/Home/End keyboard navigation that moves selection like native radios.
 * The caller owns the visuals via {@link renderOption}; this component owns the
 * button element, focus management and keyboard handling.
 */
export function RadioGroup<T extends string, I extends RadioItem<T>>({
  ariaLabel,
  items,
  value,
  onChange,
  className,
  style,
  optionClassName,
  renderOption,
}: RadioGroupProps<T, I>) {
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([])
  const currentIndex = items.findIndex((item) => item.id === value)

  // Select the option at `index` (wrapping) and move focus to it — matching how
  // arrow keys drive a native radio group.
  const selectAt = (index: number) => {
    const count = items.length
    if (count === 0) return
    const next = ((index % count) + count) % count
    onChange(items[next].id)
    buttonsRef.current[next]?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault()
        selectAt(index + 1)
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault()
        selectAt(index - 1)
        break
      case 'Home':
        event.preventDefault()
        selectAt(0)
        break
      case 'End':
        event.preventDefault()
        selectAt(items.length - 1)
        break
      default:
        break
    }
  }

  return (
    <div role="radiogroup" aria-label={ariaLabel} className={className} style={style}>
      {items.map((item, index) => {
        const active = item.id === value
        // Roving tabindex: the selected option is tabbable; if nothing matches,
        // fall back to the first so the group is always reachable by Tab.
        const tabbable = currentIndex === -1 ? index === 0 : active
        return (
          <button
            key={item.id}
            ref={(el) => {
              buttonsRef.current[index] = el
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={tabbable ? 0 : -1}
            title={item.name}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={optionClassName?.(item, active)}
          >
            {renderOption(item, active)}
          </button>
        )
      })}
    </div>
  )
}
