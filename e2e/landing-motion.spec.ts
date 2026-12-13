import { expect, test } from '@playwright/test'

test('changing the motion preference preserves the open FAQ item and keyboard focus', async ({ page }) => {
  const reactWarnings: string[] = []
  page.on('console', (message) => {
    if (/hydration|two children with the same key/i.test(message.text())) reactWarnings.push(message.text())
  })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/es')

  const clock = page.locator('main .font-mono.tabular-nums').first()
  const assembly = clock.locator('xpath=ancestor::section[1]')
  await expect(clock).toHaveText('7.43')

  const question = page.getByRole('button', { name: '¿Necesito una cuenta?' })
  await question.click()
  await expect(question).toHaveAttribute('aria-expanded', 'true')
  await expect(question).toBeFocused()
  const answerId = await question.getAttribute('aria-controls')

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(assembly).not.toHaveClass(/\bh-auto\b/)
  await expect(question).toHaveAttribute('aria-expanded', 'true')
  await expect(question).toHaveAttribute('aria-controls', answerId!)
  await expect(question).toBeFocused()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(assembly).toHaveClass(/\bh-auto\b/)
  await expect(question).toHaveAttribute('aria-expanded', 'true')
  await expect(question).toHaveAttribute('aria-controls', answerId!)
  await expect(question).toBeFocused()
  expect(reactWarnings).toEqual([])
})

test('reduced motion clears scroll transforms and reveals offscreen content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/es')

  const clock = page.locator('main .font-mono.tabular-nums').first()
  const closing = page.locator('main > section').last()
  const scrollFrame = closing.locator('.lp-panel').locator('..')
  const checkStatic = async () => {
    await expect(clock).toHaveText('7.43')
    await expect(scrollFrame).toHaveCSS('transform', 'none')
    // A visible Playwright locator may still be transparent because of an ancestor.
    await expect
      .poll(() =>
        closing
          .locator('h2 span, p, a')
          .evaluateAll(
            (nodes) => nodes.length > 0 && nodes.every((node) => node.checkVisibility({ checkOpacity: true }))
          )
      )
      .toBe(true)
  }

  await checkStatic()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(clock).toHaveText('0.00')
  await expect(scrollFrame).not.toHaveCSS('transform', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await checkStatic()
})
