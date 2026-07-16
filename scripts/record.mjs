// Headless GIF recorder for the README case study.
//
// Drives a scripted MULTI-PRODUCT session in headless Chromium — configure the
// keyboard (preset swap), switch to the mug and change its glaze, then switch to
// the lamp and toggle the light + change its warmth — and assembles the captured
// frames into an animated GIF with a pure-JS encoder (gifenc): no ffmpeg, no
// native deps. Between scripted actions the scene keeps moving on its own (idle
// auto-rotate, eased colour/material tweens, per-category camera re-framing, and
// the lamp's light fade), so the reel shows the product abstraction in motion.
//
// Usage:
//   node scripts/record.mjs [--out docs/media/forge-demo.gif] [--url http://localhost:5174]
//                           [--w 960] [--h 600] [--scale 2] [--fps 12]
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from '@playwright/test'
import { PNG } from 'pngjs'
import gifenc from 'gifenc'

const { GIFEncoder, quantize, applyPalette } = gifenc

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (!token.startsWith('--')) continue
    const key = token.slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) args[key] = true
    else {
      args[key] = next
      i += 1
    }
  }
  return args
}

/** Average-box downscale of an RGBA frame by an integer factor. Keeps GIFs small. */
function downscale(data, width, height, factor) {
  if (factor <= 1) return { data, width, height }
  const outW = Math.floor(width / factor)
  const outH = Math.floor(height / factor)
  const out = new Uint8Array(outW * outH * 4)
  for (let y = 0; y < outH; y += 1) {
    for (let x = 0; x < outW; x += 1) {
      let r = 0
      let g = 0
      let b = 0
      let a = 0
      for (let dy = 0; dy < factor; dy += 1) {
        for (let dx = 0; dx < factor; dx += 1) {
          const sx = x * factor + dx
          const sy = y * factor + dy
          const si = (sy * width + sx) * 4
          r += data[si]
          g += data[si + 1]
          b += data[si + 2]
          a += data[si + 3]
        }
      }
      const n = factor * factor
      const oi = (y * outW + x) * 4
      out[oi] = Math.round(r / n)
      out[oi + 1] = Math.round(g / n)
      out[oi + 2] = Math.round(b / n)
      out[oi + 3] = Math.round(a / n)
    }
  }
  return { data: out, width: outW, height: outH }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const url = args.url ?? 'http://localhost:5174'
  const out = args.out ?? 'docs/media/forge-demo.gif'
  const width = Number(args.w ?? 960)
  const height = Number(args.h ?? 600)
  const scale = Number(args.scale ?? 2)
  const fps = Number(args.fps ?? 12)
  const delay = Math.round(1000 / fps)

  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
    })
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForSelector('canvas')
    // Let the studio env + first frames settle so the opening frame is clean.
    await page.waitForTimeout(1500)

    // Apply a curated preset for the active product (scoped to the preset group so
    // the name can't collide with a same-named colour swatch).
    const applyPreset = async (name) => {
      await page.getByRole('group', { name: 'Preset builds' }).getByRole('button', { name }).click()
    }
    // Switch the active product via the ProductSwitcher radiogroup.
    const switchProduct = async (name) => {
      await page.getByRole('radiogroup', { name: 'Product' }).getByRole('radio', { name }).click()
    }
    // Pick an option from a named button-based radiogroup category (warmth, …),
    // whose options are visible `role="radio"` buttons.
    const pickOption = async (group, name) => {
      await page.getByRole('radiogroup', { name: group }).getByRole('radio', { name }).click()
    }
    // Pick an option from a MaterialControl category (glaze, finish, …): those use
    // native radios that are visually hidden (`sr-only`), so click the visible
    // label text instead of the input.
    const pickMaterial = async (group, name) => {
      await page
        .getByRole('radiogroup', { name: group })
        .getByText(name, { exact: true })
        .click()
    }
    // Flip the lamp's live Light switch (its checked state drives the scene).
    const toggleLight = async () => {
      await page.getByRole('switch', { name: 'Light' }).click()
    }

    // Timeline: at which frame index each scripted action fires. Between actions
    // the scene keeps moving (idle auto-rotate + eased colour/camera/light tweens).
    const TOTAL = 64
    const actions = {
      // Keyboard: apply a preset — case, keycaps and material ease into place.
      6: () => applyPreset('Midnight'),
      // Mug: switch product (camera re-frames), colour it, then change the glaze.
      18: () => switchProduct('Mug'),
      24: () => applyPreset('Sage'),
      31: () => pickMaterial('Glaze', 'Glossy glaze'),
      // Lamp: switch product, toggle the light off then on, then warm the bulb.
      40: () => switchProduct('Lamp'),
      46: () => toggleLight(),
      52: () => toggleLight(),
      58: () => pickOption('Warmth', 'Warm'),
    }

    const frames = []
    for (let i = 0; i < TOTAL; i += 1) {
      const action = actions[i]
      if (action) await action()
      const buffer = await page.screenshot({ type: 'png' })
      const png = PNG.sync.read(buffer)
      const small = downscale(png.data, png.width, png.height, scale)
      frames.push(small)
      await page.waitForTimeout(delay)
    }

    const gif = GIFEncoder()
    for (const frame of frames) {
      const palette = quantize(frame.data, 256)
      const index = applyPalette(frame.data, palette)
      gif.writeFrame(index, frame.width, frame.height, { palette, delay })
    }
    gif.finish()

    mkdirSync(dirname(out), { recursive: true })
    const bytes = gif.bytes()
    writeFileSync(out, bytes)
    const kb = (bytes.length / 1024).toFixed(0)
    console.log(
      `Saved GIF: ${out} (${frames[0].width}x${frames[0].height}, ${frames.length} frames @ ${fps}fps, ${kb} kB)`,
    )
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
