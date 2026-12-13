import { expect, test } from '@playwright/test'

test('reduced motion shows the final solve and offscreen content without a scroll reveal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  const clock = page.locator('main .font-mono.tabular-nums').first()
  const closing = page.locator('main section').last()
  const checkStatic = async () => {
    await expect(clock).toHaveText('7.43')
    // Check opacity on ancestors too. Playwright considers opacity:0 elements visible.
    await expect
      .poll(() =>
        closing
          .locator('h2 span, p, a')
          .evaluateAll(
            (nodes) => nodes.length > 0 && nodes.every((node) => node.checkVisibility({ checkOpacity: true }))
          )
      )
      .toBe(true)
    await expect(closing.locator('.lp-panel').locator('..')).toHaveCSS('transform', 'none')
  }

  await checkStatic()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(clock).toHaveText('0.00')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await checkStatic()
})
