import { expect, test } from '@playwright/test'

/**
 * End-to-end smoke test for the Forge configurator. Verifies the three things a
 * shippable build must never regress: the 3D canvas renders, changing an option
 * mutates visible state (price + a control's selected state), and the export
 * action becomes available once the renderer is ready.
 */
test.describe('Forge configurator', () => {
  test('renders the 3D canvas', async ({ page }) => {
    await page.goto('/')
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()

    // The canvas should fill the viewport (not the 300x150 default), proving the
    // R3F scene mounted and laid out. Poll, since R3F sizes it asynchronously
    // (ResizeObserver) just after mount.
    await expect
      .poll(async () => (await canvas.boundingBox())?.height ?? 0, { timeout: 10_000 })
      .toBeGreaterThan(200)
    const box = await canvas.boundingBox()
    expect(box?.width ?? 0).toBeGreaterThan(200)
  })

  test('changing a preset mutates the price and selected state', async ({ page }) => {
    await page.goto('/')

    const price = page.getByTestId('price')
    // The default build is the base price.
    await expect(price).toContainText('$149')

    const midnight = page.getByRole('button', { name: 'Midnight' })
    await expect(midnight).toHaveAttribute('aria-pressed', 'false')

    await midnight.click()

    // Midnight = metallic (+55) + ember (+22) + tactile (+8) over the $149 base.
    await expect(price).toContainText('$234')
    // The preset now reads as pressed…
    await expect(midnight).toHaveAttribute('aria-pressed', 'true')
    // …and its switch type (tactile) is checked in the switch radiogroup.
    const switchGroup = page.getByRole('radiogroup', { name: 'Switch type' })
    await expect(switchGroup.getByRole('radio', { name: 'Tactile' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  test('the export button is enabled once the scene is ready', async ({ page }) => {
    await page.goto('/')
    // Wait for the R3F canvas to mount before checking the export button, which
    // stays disabled until the renderer handle is published on scene creation.
    await expect(page.locator('canvas')).toBeVisible()
    const exportButton = page.getByRole('button', { name: 'Save your build' })
    await expect(exportButton).toBeVisible()
    await expect(exportButton).toBeEnabled({ timeout: 15_000 })
  })
})

/**
 * Multi-product end-to-end coverage (v2). Verifies the product abstraction wires
 * through to the DOM: switching products swaps the model's price + category set,
 * the lamp's live on/off switch flips, and the desktop panel collapses/expands.
 * All assertions are web-first (auto-retrying) with accessible role/name selectors
 * — no fixed sleeps — so they ride out the price tween and the panel slide.
 */
test.describe('Forge multi-product', () => {
  test('switching product changes the model price and its categories', async ({ page }) => {
    await page.goto('/')

    const products = page.getByRole('radiogroup', { name: 'Product' })
    const price = page.getByTestId('price')

    // Start on the keyboard: base price + a keyboard-only category heading present.
    await expect(products.getByRole('radio', { name: 'Keyboard' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await expect(price).toContainText('$149')
    await expect(page.getByRole('heading', { name: 'Keycap colourway' })).toBeVisible()

    // Switch to the mug.
    await products.getByRole('radio', { name: 'Mug' }).click()

    // Price re-prices to the mug (base $24), a mug-only category appears, and the
    // keyboard category is gone from the panel.
    await expect(price).toContainText('$24')
    await expect(page.getByRole('heading', { name: 'Glaze' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Handle' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Keycap colourway' })).toBeHidden()
  })

  test('the lamp light toggle flips on and off', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('radiogroup', { name: 'Product' }).getByRole('radio', { name: 'Lamp' }).click()

    const light = page.getByRole('switch', { name: 'Light' })
    // The lamp defaults to lit.
    await expect(light).toBeVisible()
    await expect(light).toHaveAttribute('aria-checked', 'true')

    await light.click()
    await expect(light).toHaveAttribute('aria-checked', 'false')

    await light.click()
    await expect(light).toHaveAttribute('aria-checked', 'true')
  })

  test('the desktop panel collapses to a rail and expands back', async ({ page }) => {
    await page.goto('/')

    // The panel (an aside landmark) and its collapse control start visible on
    // desktop. Target the landmark role, not the product-specific aria-label, so
    // this test doesn't couple to which product happens to be active.
    const panel = page.getByRole('complementary')
    const collapse = page.getByRole('button', { name: 'Collapse configurator' })
    await expect(collapse).toBeVisible()
    await expect(panel).not.toHaveAttribute('inert', /.*/)

    // Collapse: the expand rail appears and the panel is made inert (`inert`
    // removes it from the tab order + accessibility tree while it sits off-canvas,
    // so keyboard focus can't reach the hidden controls).
    await collapse.click()
    const expand = page.getByRole('button', { name: 'Expand configurator' })
    await expect(expand).toBeVisible()
    await expect(panel).toHaveAttribute('inert', /.*/)

    // Expand: the panel returns (no longer inert) and the rail goes away.
    await expand.click()
    await expect(panel).not.toHaveAttribute('inert', /.*/)
    await expect(page.getByRole('button', { name: 'Collapse configurator' })).toBeVisible()
    await expect(expand).toBeHidden()
  })
})
