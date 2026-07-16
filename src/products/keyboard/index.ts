/**
 * The keyboard product — Forge's first product behind the {@link ProductDefinition}
 * abstraction. The three-component model, geometry and eased-config behaviour stay
 * in `src/three/`; this module wires them, the existing option catalogue, the
 * pricing engine and the camera framings into one data-driven definition.
 */

import {
  BASE_CONFIG,
  BASE_PRICE,
  CASE_COLOR_PRESETS,
  CASE_MATERIAL_LIST,
  COLORWAY_LIST,
  LAYOUTS,
  PRESETS,
  SWITCH_TYPE_LIST,
  type CaseMaterialId,
  type ConfigSelection,
} from '../../config/options'
import { computePrice } from '../../lib/pricing'
import { CAMERA_FRAMINGS } from '../../three/cameraFramings'
import { defineProduct, type Framing, type OptionCategory } from '../types'
import { KeyboardModel } from './KeyboardModel'

/** Short descriptor shown under each material name. */
const MATERIAL_BLURB: Record<CaseMaterialId, string> = {
  matte: 'Soft, glare-free',
  glossy: 'Lacquered shine',
  metallic: 'Mirror-like',
}

/**
 * Camera framings keyed by category id, reusing the tested framing data. `hero`
 * is the whole-board shot (also the fallback for categories without their own
 * framing: case colour, case material and layout all frame the hero).
 */
const KEYBOARD_FRAMINGS: Record<string, Framing> = {
  hero: CAMERA_FRAMINGS.default,
  keycaps: CAMERA_FRAMINGS.keycaps,
  switch: CAMERA_FRAMINGS.switch,
}

/**
 * The keyboard's option categories, mapped from the option catalogue. Presets are
 * intentionally NOT a category (they are rendered separately by `PresetPicker`).
 * Each category's `selectionKey` names the {@link ConfigSelection} field it writes.
 */
const CATEGORIES: readonly OptionCategory[] = [
  {
    id: 'caseColor',
    label: 'Case colour',
    hint: 'Pick a preset or dial in your own.',
    kind: 'color',
    selectionKey: 'caseColor',
    options: CASE_COLOR_PRESETS.map((preset) => ({
      id: preset.color,
      name: preset.name,
      swatch: preset.color,
    })),
  },
  {
    id: 'caseMaterial',
    label: 'Case material',
    hint: 'Changes how the shell catches light.',
    kind: 'material',
    selectionKey: 'caseMaterial',
    options: CASE_MATERIAL_LIST.map((material) => ({
      id: material.id,
      name: material.name,
      description: MATERIAL_BLURB[material.id],
    })),
  },
  {
    id: 'keycaps',
    label: 'Keycap colourway',
    hint: 'Base and accent keycap colours.',
    kind: 'swatch',
    selectionKey: 'colorway',
    options: COLORWAY_LIST.map((colorway) => ({
      id: colorway.id,
      name: colorway.name,
      baseColor: colorway.baseColor,
      accentColor: colorway.accentColor,
    })),
  },
  {
    id: 'switch',
    label: 'Switch type',
    hint: "Sets the feel — and the board's accent glow.",
    kind: 'radio',
    selectionKey: 'switchType',
    options: SWITCH_TYPE_LIST.map((switchType) => ({
      id: switchType.id,
      name: switchType.name,
      swatch: switchType.accentColor,
    })),
  },
  {
    id: 'layout',
    label: 'Layout',
    hint: 'Board size — swaps live in the scene.',
    kind: 'radio',
    selectionKey: 'layout',
    columns: 3,
    options: LAYOUTS.map((layout) => ({ id: layout.id, name: layout.name })),
  },
]

export const keyboardProduct = defineProduct<ConfigSelection>({
  id: 'keyboard',
  name: 'Keyboard',
  basePrice: BASE_PRICE,
  defaultSelection: BASE_CONFIG,
  categories: CATEGORIES,
  Model: KeyboardModel,
  framings: KEYBOARD_FRAMINGS,
  price: computePrice,
  presets: PRESETS,
})
