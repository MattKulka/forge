import { useCallback } from 'react'
import type { ConfiguratorState } from '../store/useConfigurator'
import { selectActiveSelection, useConfigurator } from '../store/useConfigurator'
import type { OptionCategory } from '../products/types'
import { ColorControl } from './ColorControl'
import { MaterialControl } from './MaterialControl'
import { OptionButtons } from './OptionButtons'
import { RadioGroup } from './RadioGroup'
import { SwatchTile } from './SwatchTile'
import { ToggleControl } from './ToggleControl'

/** Read one field of the active product's selection (subscribed per-field). */
function selectField(categoryKey: string) {
  return (state: ConfiguratorState): unknown => {
    const selection = selectActiveSelection(state) as Record<string, unknown> | undefined
    return selection?.[categoryKey]
  }
}

/**
 * Renders the right control for a product {@link OptionCategory} based on its
 * `kind`, wiring the active selection value and the generic `setOption` write.
 * This is what makes the config panel data-driven: adding a category to a product
 * renders a control here with no bespoke UI code.
 */
export function CategoryControl({ category }: { category: OptionCategory }) {
  const value = useConfigurator(selectField(category.selectionKey))
  const setOption = useConfigurator((s) => s.setOption)
  const onChange = useCallback(
    (next: string) => setOption(category.id, next),
    [setOption, category.id],
  )
  // The toggle writes a boolean, not a string. `setOption` stores `unknown`, so the
  // generic write path carries the boolean straight through with no coercion.
  const onToggle = useCallback(
    (next: boolean) => setOption(category.id, next),
    [setOption, category.id],
  )

  const options = category.options ?? []
  const current = typeof value === 'string' ? value : ''

  switch (category.kind) {
    case 'color':
      return <ColorControl value={current} onChange={onChange} presets={options} />

    case 'material':
      return (
        <MaterialControl
          ariaLabel={category.label}
          value={current}
          options={options}
          onChange={onChange}
        />
      )

    case 'swatch':
      return (
        <RadioGroup
          ariaLabel={category.label}
          items={options}
          value={current}
          onChange={onChange}
          className="grid gap-1"
          // Columns derived from the option count, so the grid can never mis-wrap
          // when an option is added or removed.
          style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
          optionClassName={() =>
            'rounded-lg p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-black/60'
          }
          renderOption={(item, active) => (
            <SwatchTile
              name={item.name}
              baseColor={item.baseColor ?? '#000000'}
              accentColor={item.accentColor ?? '#000000'}
              active={active}
            />
          )}
        />
      )

    case 'radio':
      return (
        <OptionButtons
          ariaLabel={category.label}
          columns={category.columns}
          items={options.map((option) => ({
            id: option.id,
            name: option.name,
            swatch: option.swatch,
          }))}
          value={current}
          onChange={onChange}
        />
      )

    case 'toggle':
      // Read the boolean directly from the (unknown) selection value — no string
      // coercion — and write it back through the generic boolean path.
      return <ToggleControl label={category.label} checked={value === true} onChange={onToggle} />

    default: {
      // Exhaustiveness guard: adding a ControlKind without a case is a compile error.
      const _exhaustive: never = category.kind
      return _exhaustive
    }
  }
}
