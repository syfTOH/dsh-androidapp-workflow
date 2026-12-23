#!/usr/bin/env node
/**
 * Lightweight browser pseudo-device smoke check.
 *
 * Run from the project root (the project must provide playwright-core or
 * playwright):
 *   node <skill-dir>/templates/light-preview-smoke.mjs --url http://127.0.0.1:4173
 *
 * Options: --url <url>  --out <dir>  --wait-ms <n>
 * Env: BROWSER_PATH, PREVIEW_URL
 *
 * This checks 390/360/320-wide viewports for horizontal overflow, uncaught
 * page errors, and writes screenshots. It is NOT an Android emulator and
 * does not verify Android WebView, permissions, insets, or CSP. Extend it
 * with your project's own click-flow assertions.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'

function arg(name, fallback) {
  const index = process.argv.indexOf(name)
  return index >= 0 && process.argv[index + 1] !== undefined ? process.argv[index + 1] : fallback
}

const url = arg('--url', process.env.PREVIEW_URL || 'http://127.0.0.1:4173')
const outDir = path.resolve(arg('--out', 'artifacts/light-preview'))
const waitMs = Number(arg('--wait-ms', '800'))
const requireFromProject = createRequire(path.resolve('package.json'))

let chromium
for (const name of ['playwright-core', 'playwright']) {
  try {
    ;({ chromium } = requireFromProject(name))
    break
  } catch {
    // Try the next package name; the error below explains what is missing.
  }
}
if (chromium === undefined) {
  console.error('light-preview-smoke: install playwright-core (or playwright) in this project first.')
  process.exit(2)
}

const programFiles = process.env.ProgramFiles
const programFilesX86 = process.env['ProgramFiles(x86)']
const candidates = [
  process.env.BROWSER_PATH,
  programFiles && path.join(programFiles, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  programFilesX86 && path.join(programFilesX86, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  programFiles && path.join(programFiles, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
  programFilesX86 && path.join(programFilesX86, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
].filter(Boolean)
const executablePath = candidates.find(candidate => existsSync(candidate))
if (executablePath === undefined) {
  console.error('light-preview-smoke: Chrome/Edge not found. Set BROWSER_PATH to its executable.')
  process.exit(2)
}

mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const viewports = [
  { width: 390, height: 844 },
  { width: 360, height: 780 },
  { width: 320, height: 720 },
]
const results = []
const failures = []

try {
  for (const viewport of viewports) {
    const label = `${viewport.width}x${viewport.height}`
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: 'zh-CN',
      timezoneId: 'Asia/Shanghai',
    })
    const page = await context.newPage()
    const pageErrors = []
    page.on('pageerror', error => pageErrors.push(String(error)))

    try {
      const response = await page.goto(url, { waitUntil: 'load', timeout: 30_000 })
      await page.waitForTimeout(waitMs)
      const layout = await page.evaluate(() => {
        const documentElement = document.documentElement
        const width = documentElement.clientWidth
        const overflowing = [...document.querySelectorAll('body *')]
          .filter((element) => {
            const rect = element.getBoundingClientRect()
            if (rect.width === 0 || rect.height === 0) return false
            const style = getComputedStyle(element)
            if (style.display === 'none' || style.visibility === 'hidden') return false
            return rect.left < -1 || rect.right > width + 1
          })
          .slice(0, 15)
          .map(element => ({
            element: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}`,
            left: Math.round(element.getBoundingClientRect().left),
            right: Math.round(element.getBoundingClientRect().right),
          }))
        return { width, scrollWidth: documentElement.scrollWidth, overflowing }
      })
      const screenshot = path.join(outDir, `preview-${label}.png`)
      await page.screenshot({ path: screenshot, fullPage: true })
      const status = response === null ? null : response.status()
      results.push({ viewport, status, title: await page.title(), layout, pageErrors, screenshot })
      if (layout.scrollWidth > layout.width) failures.push(`${label}: horizontal scroll ${layout.scrollWidth} > ${layout.width}`)
      if (layout.overflowing.length > 0) failures.push(`${label}: ${layout.overflowing.length} element(s) outside the viewport`)
      if (pageErrors.length > 0) failures.push(`${label}: uncaught page error(s): ${pageErrors.join(' | ')}`)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      failures.push(`${label}: ${message}`)
      results.push({ viewport, error: message })
    }
    await context.close()
  }
} finally {
  await browser.close()
}

writeFileSync(path.join(outDir, 'report.json'), JSON.stringify({ url, results, failures }, null, 2))
console.log(JSON.stringify({ url, viewports: viewports.length, failures }, null, 2))
if (failures.length > 0) process.exitCode = 1
