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
            className={`flex cursor-pointer flex-col gap-0.5 rounded-lg border px-3 py-2.5 transition focus-within:ring-2 focus-within:ring-white focus-within:ring-offset-2 focus-within:ring-offset-black/60 ${
              active
                ? 'border-white/70 bg-white/10'
                : 'border-white/10 bg-white/[0.03] hover:border-white/30 hover:bg-white/[0.06]'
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
            <span className="text-sm font-medium text-white/90">{material.name}</span>
            <span className="text-[0.68rem] leading-tight text-white/40">
              {MATERIAL_BLURB[material.id]}
            </span>
          </label>
        )
      })}
    </div>
  )
}
