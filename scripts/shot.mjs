// Headless-Chromium screenshot helper for visual verification of the R3F scene.
//
// The in-app preview pane runs as a hidden tab, which pauses requestAnimationFrame
// and leaves the canvas stuck at 300x150. A real headless Chromium runs rAF normally
// and sizes the canvas correctly, so we drive it here and save a PNG to Read as an image.
//
// Usage:
//   node scripts/shot.mjs --out shot.png [--url http://localhost:5174] [--w 1280] [--h 800]
//                         [--wait 1500] [--query "?foo=bar"]
import { chromium } from '@playwright/test'

function parseArgs(argv) {
  const args = {}
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (token.startsWith('--')) {
      const key = token.slice(2)
      const next = argv[i + 1]
      if (next === undefined || next.startsWith('--')) {
        args[key] = true
      } else {
        args[key] = next
        i += 1
      }
    }
  }
  return args
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const baseUrl = args.url ?? 'http://localhost:5174'
  const query = args.query ?? ''
  const url = `${baseUrl}${query}`
  const out = args.out ?? 'shot.png'
  const width = Number(args.w ?? 1280)
  const height = Number(args.h ?? 800)
  const wait = Number(args.wait ?? 1500)

  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width, height } })
    const consoleErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => consoleErrors.push(String(err)))

    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForSelector('canvas', { timeout: 15000 })
    await page.waitForTimeout(wait)
    await page.screenshot({ path: out })

    console.log(`Saved screenshot: ${out} (${width}x${height}, waited ${wait}ms)`)
    if (consoleErrors.length > 0) {
      console.log(`Console errors (${consoleErrors.length}):`)
      for (const err of consoleErrors) console.log(`  - ${err}`)
    } else {
      console.log('Console errors: none')
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
