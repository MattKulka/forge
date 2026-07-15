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
