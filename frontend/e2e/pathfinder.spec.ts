import { expect, test } from '@playwright/test'

test('end-to-end: API online, maze generation, visualization, benchmark, and export', async ({
  page,
}) => {
  await page.goto('/')

  // 1. Dashboard & API health
  await expect(
    page.getByRole('heading', { name: /PathFinder – Intelligent Pathfinding/i }),
  ).toBeVisible()
  await expect(page.getByText('API Online')).toBeVisible({ timeout: 10_000 })
  await page.screenshot({ path: '../docs/screenshots/01-dashboard.png', fullPage: false })

  // 2. Visualizer: Generate Divide & Conquer Maze with fixed seed & run A* Instant
  await page.getByRole('navigation', { name: 'Primary Navigation' }).getByRole('button', { name: 'Visualizer' }).click()
  await expect(page.getByRole('grid', { name: /Interactive pathfinding grid/i })).toBeVisible()

  await page.getByPlaceholder('Seed (opt)').fill('2026')
  await page.getByRole('button', { name: 'Generate Maze' }).click()
  await page.waitForTimeout(300)

  await page.getByRole('button', { name: 'Instant' }).click()
  await expect(page.getByText('100%')).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(350)
  await page.screenshot({ path: '../docs/screenshots/02-visualizer.png', fullPage: false })

  // 3. Comparison: Run benchmark on the exact same generated maze & test export
  await page.getByRole('navigation', { name: 'Primary Navigation' }).getByRole('button', { name: 'Comparison' }).click()
  await page.getByRole('button', { name: 'Run Benchmark' }).click()
  await expect(page.getByText('Detailed Metrics Table')).toBeVisible({ timeout: 10_000 })
  await page.waitForTimeout(350)
  await page.screenshot({ path: '../docs/screenshots/03-comparison.png', fullPage: false })

  // Verify CSV download triggers
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export CSV' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('pathfinder_benchmark.csv')

  // 4. Explorer
  await page.getByRole('navigation', { name: 'Primary Navigation' }).getByRole('button', { name: 'Explorer' }).click()
  await expect(page.getByText('Algorithm Explorer')).toBeVisible()
  await page.waitForTimeout(350)
  await page.screenshot({ path: '../docs/screenshots/04-explorer.png', fullPage: false })
})
