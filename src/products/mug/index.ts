/**
 * The coffee-mug product — Forge v2's second product. Wires the mug option
 * catalogue, its 3D model, its camera framings, its pricing engine and its
 * presets into one data-driven {@link ProductDefinition}, exactly like the
 * keyboard. Adding it to the registry is all that surfaces it in the UI.
 */

import { defineProduct, type Framing, type OptionCategory, type Preset } from '../types'
import { MugModel } from './MugModel'
import {
  BASE_PRICE_MUG,
  MUG_BODY_PRESETS,
  MUG_DEFAULT,
  MUG_GLAZE_LIST,
  MUG_HANDLE_LIST,
  MUG_INTERIOR_PRESETS,
  MUG_SIZE_LIST,
  type MugSelection,
} from './options'
import { priceMug } from './pricing'

/**
 * Camera framings keyed by category id. The mug is much smaller than the keyboard,
 * so distances/targets sit closer in. All shots view from the −X, +Z side so the
 * handle (built on −X) reads clearly in the open left half of the canvas, away
 * from the right-hand config panel. `hero` is the 3/4 shot (also the fallback for
 * glaze + size, which frame the whole mug); `body` is a gentler 3/4 landing view;
 * `handle` moves in on the handle; `interior` looks down into the cup.
 */
const MUG_FRAMINGS: Record<string, Framing> = {
  hero: { position: [-2.7, 2.0, 3.3], target: [0, 0.78, 0] },
  body: { position: [-1.9, 1.75, 3.5], target: [0, 0.78, 0] },
  handle: { position: [-2.7, 1.6, 2.7], target: [-0.35, 0.72, 0] },
  interior: { position: [-1.0, 3.7, 1.5], target: [0, 0.85, 0] },
}

/**
 * The mug's option categories. Each category's `id` doubles as its camera-framing
 * key; `selectionKey` names the {@link MugSelection} field it writes.
 */
const CATEGORIES: readonly OptionCategory[] = [
  {
    id: 'body',
    label: 'Body colour',
    hint: 'Pick a glaze colour or dial in your own.',
    kind: 'color',
    selectionKey: 'bodyColor',
    options: MUG_BODY_PRESETS.map((preset) => ({
      id: preset.color,
      name: preset.name,
      swatch: preset.color,
    })),
  },
  {
    id: 'glaze',
    label: 'Glaze',
    hint: 'Changes how the ceramic catches light.',
    kind: 'material',
    selectionKey: 'glaze',
    options: MUG_GLAZE_LIST.map((glaze) => ({
      id: glaze.id,
      name: glaze.name,
      description: glaze.description,
    })),
  },
  {
    id: 'size',
    label: 'Size',
    hint: 'Small, medium or large pour.',
    kind: 'radio',
    selectionKey: 'size',
    columns: 3,
    options: MUG_SIZE_LIST.map((size) => ({ id: size.id, name: size.name })),
  },
  {
    id: 'handle',
    label: 'Handle',
    hint: 'Loop, D-handle, or none.',
    kind: 'radio',
    selectionKey: 'handle',
    columns: 3,
    options: MUG_HANDLE_LIST.map((handle) => ({ id: handle.id, name: handle.name })),
  },
  {
    id: 'interior',
    label: 'Interior colour',
    hint: 'The glaze pooled inside the cup.',
    kind: 'color',
    selectionKey: 'interiorColor',
    options: MUG_INTERIOR_PRESETS.map((preset) => ({
      id: preset.color,
      name: preset.name,
      swatch: preset.color,
    })),
  },
]

/** Curated full-build mugs. Each card previews via its body + interior colours. */
const PRESETS: readonly Preset<MugSelection>[] = [
  {
    id: 'espresso',
    name: 'Espresso',
    description: 'Dark glossy body with a warm cream interior.',
    selection: {
      bodyColor: '#3a2318',
      glaze: 'glossy',
      size: 'medium',
      handle: 'loop',
      interiorColor: '#f4efe6',
    },
    preview: { primary: '#3a2318', secondary: '#f4efe6' },
  },
  {
    id: 'sage',
    name: 'Sage',
    description: 'Soft matte green, large, with a squared D-handle.',
    selection: {
      bodyColor: '#7d8b6a',
      glaze: 'matte',
      size: 'large',
      handle: 'd',
      interiorColor: '#f4efe6',
    },
    preview: { primary: '#7d8b6a', secondary: '#f4efe6' },
  },
  {
    id: 'cobalt',
    name: 'Cobalt',
    description: 'Metallic cobalt lustre over a clean white glaze.',
    selection: {
      bodyColor: '#2f4f8f',
      glaze: 'metallic',
      size: 'medium',
      handle: 'loop',
      interiorColor: '#fbfbf9',
    },
    preview: { primary: '#2f4f8f', secondary: '#fbfbf9' },
  },
]

export const mugProduct = defineProduct<MugSelection>({
  id: 'mug',
  name: 'Mug',
  basePrice: BASE_PRICE_MUG,
  defaultSelection: MUG_DEFAULT,
  categories: CATEGORIES,
  Model: MugModel,
  framings: MUG_FRAMINGS,
  price: priceMug,
  presets: PRESETS,
})
