/**
 * Keyboard layout data.
 *
 * A layout is a set of {@link KeyDef}s. Each key knows its row, its sequential
 * column index within that row, its width in key units (1u = one standard cap),
 * and its center `x` position (in key units, measured from the row's left edge)
 * so downstream code can place instanced meshes without re-deriving geometry.
 *
 * Layouts are authored as rows of tokens (a key or a horizontal gap). Gaps model
 * the space between the main block and the nav / arrow / numpad clusters. `x` is
 * accumulated across a row including gaps; `col` only advances for real keys, so
 * every (row, col) pair is unique by construction.
 */

export type KeyboardSize = 'sixty' | 'tkl' | 'full'

export interface KeyDef {
  /** Stable, unique-within-layout identifier. */
  id: string
  /** Row index, 0 = top (function/number row) increasing toward the user. */
  row: number
  /** Sequential column index within the row (0-based, gaps excluded). */
  col: number
  /** Width in key units (1u default). */
  w: number
  /** Center x position in key units, from the row's left origin. */
  x: number
  /** True for keycaps rendered in the accent color. */
  accent?: boolean
}

/** A key token: a label plus optional width / accent flag. */
interface KeyTok {
  id: string
  w?: number
  accent?: boolean
}
/** A horizontal spacer that advances x without emitting a key. */
interface GapTok {
  gap: number
}
type Tok = KeyTok | GapTok

function isGap(tok: Tok): tok is GapTok {
  return 'gap' in tok
}

/** Build KeyDefs for one layout from its rows of tokens. */
function buildLayout(rows: Tok[][]): KeyDef[] {
  const keys: KeyDef[] = []
  rows.forEach((row, rowIndex) => {
    let cursor = 0
    let col = 0
    for (const tok of row) {
      if (isGap(tok)) {
        cursor += tok.gap
        continue
      }
      const w = tok.w ?? 1
      keys.push({
        id: tok.id,
        row: rowIndex,
        col,
        w,
        x: cursor + w / 2,
        accent: tok.accent,
      })
      cursor += w
      col += 1
    }
  })
  return keys
}

// --- Token helpers -----------------------------------------------------------

/** Expand a string of single-unit keys, e.g. row('QWERTYUIOP'). */
function keys(label: string): KeyTok[] {
  return label.split('').map((ch) => ({ id: ch }))
}

const GAP_CLUSTER = 0.5

// --- 60% -------------------------------------------------------------------
// 61 keys: number row, qwerty, home, shift, and bottom modifier rows.

const numberRow: Tok[] = [
  { id: 'Esc', accent: true },
  ...keys('1234567890'),
  { id: 'Minus' },
  { id: 'Equal' },
  { id: 'Backspace', w: 2 },
]
const qwertyRow: Tok[] = [
  { id: 'Tab', w: 1.5 },
  ...keys('QWERTYUIOP'),
  { id: 'LBracket' },
  { id: 'RBracket' },
  { id: 'Backslash', w: 1.5 },
]
const homeRow: Tok[] = [
  { id: 'Caps', w: 1.75 },
  ...keys('ASDFGHJKL'),
  { id: 'Semicolon' },
  { id: 'Quote' },
  { id: 'Enter', w: 2.25, accent: true },
]
const shiftRow: Tok[] = [
  { id: 'LShift', w: 2.25 },
  ...keys('ZXCVBNM'),
  { id: 'Comma' },
  { id: 'Period' },
  { id: 'Slash' },
  { id: 'RShift', w: 2.75 },
]
const bottomRow: Tok[] = [
  { id: 'LCtrl', w: 1.25 },
  { id: 'LWin', w: 1.25 },
  { id: 'LAlt', w: 1.25 },
  { id: 'Space', w: 6.25 },
  { id: 'RAlt', w: 1.25 },
  { id: 'RWin', w: 1.25 },
  { id: 'Menu', w: 1.25 },
  { id: 'RCtrl', w: 1.25 },
]

const SIXTY_ROWS: Tok[][] = [numberRow, qwertyRow, homeRow, shiftRow, bottomRow]

// --- TKL --------------------------------------------------------------------
// Adds a function row on top and a nav cluster + arrow keys on the right.
// The main block reuses the 60% rows; the first row swaps Esc -> Grave.

const functionRow: Tok[] = [
  { id: 'Esc', accent: true },
  { gap: 1 },
  { id: 'F1' },
  { id: 'F2' },
  { id: 'F3' },
  { id: 'F4' },
  { gap: 0.5 },
  { id: 'F5' },
  { id: 'F6' },
  { id: 'F7' },
  { id: 'F8' },
  { gap: 0.5 },
  { id: 'F9' },
  { id: 'F10' },
  { id: 'F11' },
  { id: 'F12' },
  { gap: 0.5 },
  { id: 'PrtSc' },
  { id: 'ScrLk' },
  { id: 'Pause' },
]

// Number row for TKL/full: Grave instead of Esc (Esc lives in the function row).
const numberRowFull: Tok[] = [
  { id: 'Grave' },
  ...keys('1234567890'),
  { id: 'Minus' },
  { id: 'Equal' },
  { id: 'Backspace', w: 2 },
]

// Nav cluster + arrows, appended to the matching main rows with a gap.
const navTop: Tok[] = [{ gap: GAP_CLUSTER }, { id: 'Insert' }, { id: 'Home' }, { id: 'PageUp' }]
const navBottom: Tok[] = [{ gap: GAP_CLUSTER }, { id: 'Delete' }, { id: 'End' }, { id: 'PageDown' }]
const arrowUp: Tok[] = [{ gap: GAP_CLUSTER + 1 }, { id: 'Up', accent: true }]
const arrowRow: Tok[] = [
  { gap: GAP_CLUSTER },
  { id: 'Left', accent: true },
  { id: 'Down', accent: true },
  { id: 'Right', accent: true },
]

const TKL_ROWS: Tok[][] = [
  functionRow,
  [...numberRowFull, ...navTop],
  [...qwertyRow, ...navBottom],
  homeRow,
  [...shiftRow, ...arrowUp],
  [...bottomRow, ...arrowRow],
]

// --- Full -------------------------------------------------------------------
// TKL plus a numpad on the far right.

const numpadRows: Tok[][] = [
  [{ id: 'NumLk' }, { id: 'NpDiv' }, { id: 'NpMul' }, { id: 'NpSub' }],
  [{ id: 'Np7' }, { id: 'Np8' }, { id: 'Np9' }, { id: 'NpAdd' }],
  [{ id: 'Np4' }, { id: 'Np5' }, { id: 'Np6' }],
  [{ id: 'Np1' }, { id: 'Np2' }, { id: 'Np3' }, { id: 'NpEnter', accent: true }],
  [{ id: 'Np0', w: 2 }, { id: 'NpDot' }],
]

// The numpad sits to the right of the nav cluster. Its rows align with TKL rows
// 1..5 (the number row through the bottom row).
const NUMPAD_GAP: Tok = { gap: GAP_CLUSTER }
function withNumpad(baseRows: Tok[][]): Tok[][] {
  return baseRows.map((row, i) => {
    // Numpad occupies TKL rows 1..5 (function row 0 stays untouched).
    const pad = numpadRows[i - 1]
    if (!pad) return row
    return [...row, NUMPAD_GAP, ...pad]
  })
}

const FULL_ROWS: Tok[][] = withNumpad(TKL_ROWS)

// --- Public API -------------------------------------------------------------

const LAYOUTS: Record<KeyboardSize, Tok[][]> = {
  sixty: SIXTY_ROWS,
  tkl: TKL_ROWS,
  full: FULL_ROWS,
}

const CACHE = new Map<KeyboardSize, KeyDef[]>()

export function getLayout(size: KeyboardSize): KeyDef[] {
  const cached = CACHE.get(size)
  if (cached) return cached
  const built = buildLayout(LAYOUTS[size])
  CACHE.set(size, built)
  return built
}

export interface LayoutBounds {
  /** Total width of the layout in key units. */
  width: number
  /** Total depth (number of rows) in key units. */
  depth: number
  /** Number of rows. */
  rows: number
}

/** Footprint of a layout in key units (before any world scaling). */
export function getLayoutBounds(size: KeyboardSize): LayoutBounds {
  const layout = getLayout(size)
  let maxX = 0
  let maxRow = 0
  for (const key of layout) {
    maxX = Math.max(maxX, key.x + key.w / 2)
    maxRow = Math.max(maxRow, key.row)
  }
  const rows = maxRow + 1
  return { width: maxX, depth: rows, rows }
}

export interface LayoutMetaEntry {
  keyCount: number
  label: string
}

export const LAYOUT_META: Record<KeyboardSize, LayoutMetaEntry> = {
  sixty: { keyCount: getLayout('sixty').length, label: '60%' },
  tkl: { keyCount: getLayout('tkl').length, label: 'Tenkeyless' },
  full: { keyCount: getLayout('full').length, label: 'Full-size' },
}
