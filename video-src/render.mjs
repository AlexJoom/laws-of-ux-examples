#!/usr/bin/env node
// Render law videos to ../assets/video/<law>.mp4 and <law>.jpg (the poster).
//   npm run dev                      (in another terminal; serves on :5199)
//   node render.mjs                  every law in examples/
//   node render.mjs doherty-threshold fitts-law
// Records the whole square (caption band + stage) frame by frame on the
// kit's virtual clock, so no frame drops, then encodes with ffmpeg.
import { mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { launch } from './scripts/browser.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const base = process.env.BASE || 'http://127.0.0.1:5199'
const out = resolve(here, '../assets/video')
const fps = 30
const names = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(join(here, 'examples')).filter((n) => existsSync(join(here, 'examples', n, 'index.tsx')))
mkdirSync(out, { recursive: true })

const browser = await launch()
for (const name of names) {
  const frames = join(here, 'frames', name)
  rmSync(frames, { recursive: true, force: true })
  mkdirSync(frames, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 700, height: 700 }, deviceScaleFactor: 2 })

  // Poster: the still the Stage shows under reduced motion
  await page.goto(`${base}/?embed=${name}&still=1`)
  await page.waitForSelector('#example .law-video .ss-stage')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(600)
  await page.locator('#example .law-video').screenshot({ path: join(frames, 'poster.png') })

  // The loop, frame by frame
  await page.goto(`${base}/?embed=${name}`)
  await page.waitForSelector('#example .law-video .ss-stage')
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => window.postMessage({ type: 'stageshow:control', visible: true, playing: false }, location.origin))
  await page.waitForTimeout(300)
  const square = page.locator('#example .law-video')
  const per = Math.round(60 / fps)
  let n = 0
  for (; n < 40 * fps; n++) {
    await square.screenshot({ path: join(frames, `f${String(n).padStart(5, '0')}.png`) })
    const mark = await page.evaluate(async (k) => { await window.__stageshow.clock.step(k); return document.querySelector('#example .ss-stage')?.dataset.mark }, per)
    if (mark === 'loop') break
  }
  await page.close()

  const mp4 = join(out, `${name}.mp4`)
  const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(frames, 'f%05d.png'),
    '-vf', 'scale=1080:1080:flags=lanczos', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', '-an', mp4], { stdio: 'inherit' })
  if (enc.status !== 0) { console.error(`${name}: ffmpeg failed`); process.exitCode = 1; continue }
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(frames, 'poster.png'), '-vf', 'scale=1080:1080:flags=lanczos', '-q:v', '4', join(out, `${name}.jpg`)], { stdio: 'inherit' })
  rmSync(frames, { recursive: true, force: true })
  console.log(`${name}: ${n + 1} frames (${((n + 1) / fps).toFixed(1)} s) -> assets/video/${name}.mp4`)
}
await browser.close()
