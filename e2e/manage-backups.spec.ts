import { expect, test } from '@playwright/test'
import { createCube } from './utils/create-cube'
import { solveOnTimer } from './utils/solve-on-timer'
import { getIndexedDBData } from './utils/indexdb-helpers'
import fs from 'fs'
import { Cube } from '@/entities/cube/model/types'

test.describe('should manage import/exports correctly', () => {
  test('should export app data to a file', async ({ page }) => {
    await createCube(page, 'TestCube', '3x3')
    await page.getByTestId('utilize-cube-button-TestCube').click()
    await expect(page.getByTestId('timer-touch-area')).toBeVisible()

    await solveOnTimer(page, 'TestCube', 0)
    await solveOnTimer(page, 'TestCube', 1)

    await page.getByRole('link', { name: 'Solves' }).click()

    await expect(page.getByTestId('solve-grid-item-0')).toBeVisible()
    await expect(page.getByTestId('solve-grid-item-1')).toBeVisible()
    await page.getByTestId('solve-grid-item-0').click()

    await expect(page.getByTestId('solve-details-dialog-content')).toBeVisible()
    await expect(page.getByTestId('delete-solve-button')).toBeVisible()
    await page.getByTestId('delete-solve-button').click()
    await expect(page.getByTestId('solve-details-dialog-content')).toBeHidden()
    await expect(page.getByTestId('solve-grid-item-1')).toBeHidden()

    await page.getByRole('link', { name: 'Settings' }).click()
    const downloadPromise = page.waitForEvent('download')
    await page.getByTestId('export-data-to-file-button').click()

    const download = await downloadPromise

    const path = await download.path()
    if (!path) throw new Error('No download path or stream available')
    const content = await fs.promises.readFile(path, 'utf-8')

    const data = JSON.parse(content) as Cube[]
    expect(Array.isArray(data)).toBe(true)
    expect(data.length).toBe(1)
    expect(data[0].name).toBe('TestCube')
    expect(data[0].solves.all.length).toBe(0)
    expect(data[0].solves.session.length).toBe(2)

    const deletedSolve = data[0].solves.session.findIndex((solve) => solve.isDeleted)
    expect(deletedSolve).not.toBe(-1)
  })

  test('warns before replacing existing data with an Acubemy import', async ({ page }) => {
    const showImport = async (session: string) => {
      await page.goto('/es/options?redirect=import')
      const buffer = Buffer.from(
        `solve_id,date,total_time,scramble,session_name\n1,2025-06-17T12:00:00Z,12000,R U,${session}`
      )
      await page
        .getByTestId('import-backup-dropzone')
        .locator('input[type=file]')
        .setInputFiles({ name: 'acubemy.csv', mimeType: 'text/csv', buffer })
    }
    const review = page.getByRole('dialog', { name: 'Review Imported Data' })
    await showImport('Existing')
    await review.getByRole('button', { name: 'Confirm', exact: true }).click()
    await expect(page).toHaveURL(/\/es\/cubes/)
    const original = await getIndexedDBData(page)
    expect(original.map((cube) => cube.name)).toEqual(['Acubemy Existing'])

    await showImport('Practice')
    await expect(review).toHaveAccessibleDescription(/replaces your current collections and solves/i)
    await review.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(review).toBeHidden()
    expect(await getIndexedDBData(page)).toEqual(original)

    await showImport('Practice')
    await review.getByRole('button', { name: 'Confirm', exact: true }).click()
    await expect(review).toBeHidden()
    await expect.poll(async () => (await getIndexedDBData(page)).map((cube) => cube.name)).toEqual(['Acubemy Practice'])
  })
})
