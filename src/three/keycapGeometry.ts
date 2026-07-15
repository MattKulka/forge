import { ExtrudeGeometry, Shape, type BufferGeometry } from 'three'

/**
 * A single, reusable keycap geometry (~1u footprint) shared by every instance in
 * the {@link Keycaps} instanced mesh.
 *
 * The cap is an extruded rounded rectangle with beveled edges (the top fillet),
 * tapered so the top is narrower than the base (the classic sculpted profile),
 * with a subtle concave dish across the top face. It is built in "key-unit"
 * space: the base footprint is {@link CAP_FOOTPRINT} wide/deep and the cap spans
 * y ∈ [0, {@link CAP_HEIGHT}], resting on y = 0 so callers can sit it on a plate.
 */

/** Base footprint of a 1u cap (1u minus the inter-cap gap). */
export const CAP_FOOTPRINT = 0.9
/** Height of a keycap from base to top face. */
export const CAP_HEIGHT = 0.6

const CORNER_RADIUS = 0.11
const BEVEL = 0.05
const TOP_SCALE = 0.8 // top face is 80% of the base footprint (taper)
const DISH_DEPTH = 0.05 // depth of the concave top dish

function roundedRectShape(size: number, radius: number): Shape {
  const s = size / 2
  const r = Math.min(radius, s)
  const shape = new Shape()
  shape.moveTo(-s + r, -s)
  shape.lineTo(s - r, -s)
  shape.quadraticCurveTo(s, -s, s, -s + r)
  shape.lineTo(s, s - r)
  shape.quadraticCurveTo(s, s, s - r, s)
  shape.lineTo(-s + r, s)
  shape.quadraticCurveTo(-s, s, -s, s - r)
  shape.lineTo(-s, -s + r)
  shape.quadraticCurveTo(-s, -s, -s + r, -s)
  return shape
}

export function createKeycapGeometry(): BufferGeometry {
  const inset = BEVEL
  const shape = roundedRectShape(CAP_FOOTPRINT - inset * 2, CORNER_RADIUS)
  const geo = new ExtrudeGeometry(shape, {
    depth: CAP_HEIGHT - inset * 2,
    bevelEnabled: true,
    bevelThickness: inset,
    bevelSize: inset,
    bevelSegments: 3,
    steps: 1,
    curveSegments: 6,
  })

  // Extrude builds in the XY plane along +Z; rotate so height runs along +Y.
  geo.rotateX(-Math.PI / 2)
  geo.computeBoundingBox()
  const bbox = geo.boundingBox
  if (bbox) {
    const minY = bbox.min.y
    const maxY = bbox.max.y
    const span = maxY - minY || 1
    geo.translate(0, -minY, 0) // base sits on y = 0

    // Taper the sides toward the top and dish the top face.
    const pos = geo.attributes.position
    const half = CAP_FOOTPRINT / 2
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const t = Math.min(Math.max((y - 0) / span, 0), 1)
      const scale = 1 - (1 - TOP_SCALE) * t
      let ny = y
      if (t > 0.85) {
        // Concave dish on the top face, deepest at the center.
        const radial = Math.min(Math.sqrt(x * x + z * z) / half, 1)
        ny -= DISH_DEPTH * (1 - radial * radial)
      }
      pos.setXYZ(i, x * scale, ny, z * scale)
    }
    pos.needsUpdate = true
  }

  geo.computeVertexNormals()
  return geo
}
