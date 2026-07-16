/**
 * The desk-lamp product — Forge v2's third product and its lighting showcase. Wires
 * the lamp option catalogue, its 3D model (a real emissive bulb + point light), its
 * camera framings, its pricing engine and its presets into one data-driven
 * {@link ProductDefinition}. Registering it is all that surfaces it in the UI.
 */

import { defineProduct, type Framing, type OptionCategory, type Preset } from '../types'
import { LampModel } from './LampModel'
import {
  BASE_PRICE_LAMP,
  LAMP_DEFAULT,
  LAMP_FINISH_LIST,
  LAMP_POSTURE_LIST,
  LAMP_SHADE_PRESETS,
  LAMP_WARMTH_LIST,
  type LampSelection,
} from './options'
import { priceLamp } from './pricing'

/**
 * Camera framings keyed by category id. All shots view from the −X, +Z side so the
 * arm (which leans toward −X) reads in the open left half of the canvas, away from
 * the right-hand config panel. `hero` is the 3/4 whole-lamp shot showing the light
 * pool (also the fallback for the Light and Posture categories, which change the
 * whole silhouette); `shade` frames the head; `bulb` moves in close on the glowing
 * bulb; `base` drops low onto the weighted base where the finish reads largest.
 * Distances/polar angles are kept inside the OrbitControls limits (2.2–7, 0.2–1.52).
 */
const LAMP_FRAMINGS: Record<string, Framing> = {
  hero: { position: [-2.85, 1.35, 3.5], target: [-0.2, 0.92, 0] },
  shade: { position: [-2.15, 1.95, 2.7], target: [-0.42, 1.6, 0] },
  bulb: { position: [-1.8, 1.95, 2.05], target: [-0.46, 1.65, 0] },
  base: { position: [-2.2, 1.0, 2.9], target: [0, 0.3, 0] },
}

/**
 * The lamp's option categories. Each category's `id` doubles as its camera-framing
 * key; `selectionKey` names the {@link LampSelection} field it writes. Light leads
 * (it is the showcase — and, having no dedicated framing, it frames the whole lamp
 * via the `hero` fallback, so the product lands on a flattering 3/4 with its light
 * pool). Posture likewise falls back to `hero`. `Light` uses the `toggle` control
 * kind (Milestone C1).
 */
const CATEGORIES: readonly OptionCategory[] = [
  {
    id: 'light',
    label: 'Light',
    hint: 'Switch the bulb on or off — watch the scene respond.',
    kind: 'toggle',
    selectionKey: 'on',
  },
  {
    id: 'base',
    label: 'Body finish',
    hint: 'How the metalwork catches light — read on the weighted base.',
    kind: 'material',
    selectionKey: 'bodyFinish',
    options: LAMP_FINISH_LIST.map((finish) => ({
      id: finish.id,
      name: finish.name,
      description: finish.description,
    })),
  },
  {
    id: 'shade',
    label: 'Shade colour',
    hint: 'Pick a shade colour or dial in your own.',
    kind: 'color',
    selectionKey: 'shadeColor',
    options: LAMP_SHADE_PRESETS.map((preset) => ({
      id: preset.color,
      name: preset.name,
      swatch: preset.color,
    })),
  },
  {
    id: 'bulb',
    label: 'Warmth',
    hint: 'The colour temperature of the light.',
    kind: 'radio',
    selectionKey: 'warmth',
    columns: 3,
    options: LAMP_WARMTH_LIST.map((warmth) => ({
      id: warmth.id,
      name: warmth.name,
      swatch: warmth.color,
    })),
  },
  {
    id: 'posture',
    label: 'Posture',
    hint: 'Re-pose the arm: upright, reading, or relaxed.',
    kind: 'radio',
    selectionKey: 'posture',
    columns: 3,
    options: LAMP_POSTURE_LIST.map((posture) => ({ id: posture.id, name: posture.name })),
  },
]

/** Curated full-build lamps. Each card previews via its shade + warmth colours. */
const PRESETS: readonly Preset<LampSelection>[] = [
  {
    id: 'studio',
    name: 'Studio',
    description: 'Brushed aluminium, neutral light, poised to read.',
    selection: {
      bodyFinish: 'brushed',
      shadeColor: '#efe9dd',
      warmth: 'neutral',
      on: true,
      posture: 'reading',
    },
    preview: { primary: '#efe9dd', secondary: '#ffe9cc' },
  },
  {
    id: 'noir',
    name: 'Noir',
    description: 'Lacquered black with a cool, reclined wash.',
    selection: {
      bodyFinish: 'black',
      shadeColor: '#33343a',
      warmth: 'cool',
      on: true,
      posture: 'relaxed',
    },
    preview: { primary: '#33343a', secondary: '#9ec2ff' },
  },
  {
    id: 'amber',
    name: 'Amber',
    description: 'Matte body, brass shade, warm upright glow.',
    selection: {
      bodyFinish: 'matte',
      shadeColor: '#c8a367',
      warmth: 'warm',
      on: true,
      posture: 'upright',
    },
    preview: { primary: '#c8a367', secondary: '#ff8a33' },
  },
]

export const lampProduct = defineProduct<LampSelection>({
  id: 'lamp',
  name: 'Lamp',
  basePrice: BASE_PRICE_LAMP,
  defaultSelection: LAMP_DEFAULT,
  categories: CATEGORIES,
  Model: LampModel,
  framings: LAMP_FRAMINGS,
  price: priceLamp,
  presets: PRESETS,
})
