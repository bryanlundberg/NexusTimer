import { expect, test } from '@playwright/test'

test('full F2L timing uses a full scramble and can undo an attempt', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/algorithms/trainer')
  const decline = page.getByRole('button', { name: 'Decline' })
  if (await decline.isVisible()) await decline.click()

  await page.getByRole('combobox').click()
  await expect(page.getByRole('option', { name: /^F2L \d+ algs$/ })).toBeVisible()
  await page.getByRole('option', { name: 'Full F2L' }).click()

  const scramble = page.locator('#touch code')
  await expect(scramble).not.toBeEmpty()
  const original = await scramble.innerText()
  await expect(page.getByText('Fully solve the cube before applying the next scramble.')).toBeVisible()

  await page.keyboard.down('Space')
  await page.waitForTimeout(600)
  await page.keyboard.up('Space')
  await page.waitForTimeout(500)
  await page.keyboard.press('Space')

  await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible()
  await expect(scramble).not.toHaveText(original)
  if (await decline.isVisible()) await decline.click()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(scramble).toHaveText(original)
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page.getByRole('button', { name: '<20s' }).click()
  await page.getByRole('button', { name: 'Under <30s' }).click()
  await page.getByRole('button', { name: 'Apply' }).click()
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await expect(page.getByRole('button', { name: '<30s' })).toBeVisible()
})

test('signed-in full F2L attempts use their own trainer history', async ({ page }) => {
  const solves: { _id: string; methodSlug: string; caseId: string; timeMs: number; createdAt: string }[] = []
  let rejectNextSave = true
  let rejectHistory = false
  await page.route('**/api/auth/get-session**', (route) =>
    route.fulfill({
      json: {
        user: { id: 'test-user', name: 'Test', email: 'test@example.test' },
        session: { id: 'test-session', userId: 'test-user', expiresAt: '2099-01-01T00:00:00.000Z' }
      }
    })
  )
  await page.route('**/api/v1/trainer/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.pathname.endsWith('/solves') && request.method() === 'POST') {
      if (rejectNextSave) {
        rejectNextSave = false
        return route.fulfill({ status: 500, json: { message: 'Save failed' } })
      }
      const input = request.postDataJSON() as { methodSlug: string; caseId: string; timeMs: number }
      const solve = { ...input, _id: '64b7f0c2a1b2c3d4e5f60718', createdAt: new Date().toISOString() }
      solves.unshift(solve)
      return route.fulfill({ status: 201, json: { solve } })
    }
    if (url.pathname.includes('/solves/') && request.method() === 'DELETE') {
      solves.splice(0, solves.length)
      return route.fulfill({ json: { ok: true } })
    }
    if (url.pathname.endsWith('/solves')) {
      if (rejectHistory) return route.fulfill({ status: 500, json: { message: 'History failed' } })
      return route.fulfill({ json: { solves } })
    }
    if (url.pathname.endsWith('/stats')) {
      const totalTimeMs = solves.reduce((total, solve) => total + solve.timeMs, 0)
      const stats = solves.length
        ? {
            totalSolves: solves.length,
            totalTimeMs,
            bestSingleMs: solves[0].timeMs,
            cases: {
              'full-f2l': {
                totalSolves: solves.length,
                totalTimeMs,
                bestSingleMs: solves[0].timeMs,
                lastSolveMs: solves[0].timeMs,
                lastSolveAt: Date.now(),
                recentTimes: solves.map((solve) => solve.timeMs)
              }
            }
          }
        : null
      return route.fulfill({ json: { method: url.searchParams.get('method'), stats } })
    }
    return route.fulfill({ json: { caseIds: [] } })
  })

  await page.goto('/algorithms/trainer')
  await page.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Full F2L' }).click()
  await expect(page.locator('#touch code')).not.toBeEmpty()
  await page.keyboard.down('Space')
  await page.waitForTimeout(600)
  await page.keyboard.up('Space')
  await page.waitForTimeout(500)
  await page.keyboard.press('Space')
  await expect(page.getByText("Couldn't save the trainer time.")).toBeVisible()
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0)
  expect(solves).toHaveLength(0)

  await expect(page.getByRole('button', { name: 'Settings', exact: true })).toBeEnabled()
  await expect(page.locator('#touch code')).not.toBeEmpty()
  await page.keyboard.down('Space')
  await page.waitForTimeout(600)
  await page.keyboard.up('Space')
  await page.waitForTimeout(500)
  await page.keyboard.press('Space')
  await expect.poll(() => solves.length).toBe(1)
  expect(solves[0]).toMatchObject({ methodSlug: 'full-f2l', caseId: 'full-f2l' })

  const decline = page.getByRole('button', { name: 'Decline' })
  if (await decline.isVisible()) await decline.click()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => solves.length).toBe(0)
  await expect(page.getByText('Updating trainer…')).toHaveCount(0)
  await page.keyboard.down('Space')
  await page.waitForTimeout(600)
  await page.keyboard.up('Space')
  await page.waitForTimeout(500)
  await page.keyboard.press('Space')
  await expect.poll(() => solves.length).toBe(1)
  rejectHistory = true
  await page.getByRole('link', { name: 'Method stats' }).click()
  await expect(page.getByText("Couldn't load trainer history. Try again.")).toBeVisible()
  rejectHistory = false
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible()
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect.poll(() => solves.length).toBe(0)
})
