import { PRODUCTS } from '../products/registry'
import { useConfigurator } from '../store/useConfigurator'
import { RadioGroup } from './RadioGroup'

/**
 * Segmented control over the registered products. Built on {@link RadioGroup}, so
 * it has full radiogroup semantics (`role="radiogroup"`/`role="radio"` +
 * `aria-checked`), a roving tabindex and arrow-key operability. Switching product
 * resets the active category to the new product's hero, so the camera re-frames.
 * With a single product it renders one full-width segment.
 */
export function ProductSwitcher({ className = '' }: { className?: string }) {
  const activeProductId = useConfigurator((s) => s.activeProductId)
  const setActiveProduct = useConfigurator((s) => s.setActiveProduct)

  return (
    <RadioGroup
      ariaLabel="Product"
      items={PRODUCTS.map((product) => ({ id: product.id, name: product.name }))}
      value={activeProductId}
      onChange={setActiveProduct}
      className={`flex gap-1 rounded-xl border border-black/10 bg-black/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.04] ${className}`}
      optionClassName={(_item, active) =>
        `flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-black/60 ${
          active
            ? 'bg-white text-zinc-900 shadow-sm dark:bg-white/15 dark:text-white'
            : 'text-zinc-500 hover:text-zinc-800 dark:text-white/50 dark:hover:text-white/80'
        }`
      }
      renderOption={(item) => item.name}
    />
  )
}
