import { useId } from 'react'
import { CASE_MATERIAL_LIST, type CaseMaterialId } from '../config/options'
import { useConfigurator } from '../store/useConfigurator'

/** Short descriptor of each finish, shown under the material name. */
const MATERIAL_BLURB: Record<CaseMaterialId, string> = {
  matte: 'Soft, glare-free',
  glossy: 'Lacquered shine',
  metallic: 'Mirror-like',
}

/**
 * Case material selector as a native radio group (matte / glossy / metallic).
 * Native radios give full keyboard support (arrow keys, roving tabindex) for
 * free. Selecting a finish updates the case's PBR params in real time.
 */
export function MaterialControl() {
  const name = useId()
  const caseMaterialId = useConfigurator((s) => s.caseMaterialId)
  const setCaseMaterial = useConfigurator((s) => s.setCaseMaterial)

  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Case material">
      {CASE_MATERIAL_LIST.map((material) => {
        const active = material.id === caseMaterialId
        const id = `${name}-${material.id}`
        return (
          <label
            key={material.id}
            htmlFor={id}
            className={`flex cursor-pointer flex-col gap-0.5 rounded-lg border px-3 py-2.5 transition focus-within:ring-2 focus-within:ring-zinc-900 focus-within:ring-offset-2 focus-within:ring-offset-white dark:focus-within:ring-white dark:focus-within:ring-offset-black/60 ${
              active
                ? 'border-zinc-900/70 bg-black/[0.06] dark:border-white/70 dark:bg-white/10'
                : 'border-black/10 bg-black/[0.02] hover:border-black/25 hover:bg-black/[0.05] dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/30 dark:hover:bg-white/[0.06]'
            }`}
          >
            <input
              id={id}
              type="radio"
              name={name}
              value={material.id}
              checked={active}
              onChange={() => setCaseMaterial(material.id)}
              className="sr-only"
            />
            <span className="text-sm font-medium text-zinc-800 dark:text-white/90">
              {material.name}
            </span>
            <span className="text-[0.68rem] leading-tight text-zinc-500 dark:text-white/40">
              {MATERIAL_BLURB[material.id]}
            </span>
          </label>
        )
      })}
    </div>
  )
}
