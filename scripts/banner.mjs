/**
 * Build a wide email banner from an event file and a seasonal frame.
 *
 *   npm run banner -- <event-id> [frame]
 *
 * Frames live in banner/frames/<frame>.jpg, next to this script, and are not published.
 * The picture is written to out/<event-id>-banner.png.
 */
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, mkdir, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { parse } from 'yaml'
import sharp from 'sharp'

const run = promisify(execFile)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CHICAGO = 'America/Chicago'
const textSource = path.join(root, 'scripts/banner-text.swift')
const textTool = path.join(root, 'out/banner-text')

const owls = {
  grill: 'owl-grill.png',
  sports: 'owl-basketball.png',
  games: 'owl-playing.png',
}

const [eventId, frameName = 'fall'] = process.argv.slice(2)

if (!eventId) {
  console.error('Usage: npm run banner -- <event-id> [frame]')
  process.exit(1)
}

async function eventData(id) {
  const file = path.join(root, 'src/content/events', `${id}.md`)
  if (!existsSync(file)) {
    throw new Error(`Event not found: ${file}`)
  }
  const raw = await readFile(file, 'utf8')
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) {
    throw new Error(`No front matter in ${file}`)
  }
  return parse(match[1])
}

function framePath(name) {
  const dir = path.join(root, 'banner/frames')
  for (const ext of ['.jpg', '.jpeg', '.png']) {
    const file = path.join(dir, `${name}${ext}`)
    if (existsSync(file)) {
      return file
    }
  }
  throw new Error(`Frame not found: banner/frames/${name}.jpg`)
}

function dateLine(start) {
  return start.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: CHICAGO,
  })
}

function clock(date) {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: CHICAGO,
  })
}

function timeLine(start, end) {
  if (!(end instanceof Date) || end <= start) {
    return clock(start)
  }
  return `${clock(start)} – ${clock(end)}`
}

// SVG font-face does not load Georgia in the image library this script uses,
// so the letters are drawn with Core Text.
async function textRenderer() {
  const source = await stat(textSource)
  const built = existsSync(textTool) ? await stat(textTool) : null
  if (!built || built.mtimeMs < source.mtimeMs) {
    await mkdir(path.dirname(textTool), { recursive: true })
    await run('swiftc', ['-O', '-o', textTool, textSource])
  }
  return textTool
}

async function renderText(tool, text, size, fill, bold) {
  const dir = await mkdtemp(path.join(tmpdir(), 'banner-text-'))
  const png = path.join(dir, 'line.png')
  await run(tool, [text, String(size), bold ? 'bold' : 'regular', fill.slice(1), png])
  const trimmed = await sharp(png).trim().png().toBuffer()
  await rm(dir, { recursive: true, force: true })
  return trimmed
}

// A 1024×438 frame has extra white in the middle. Keep the leaf edges and
// join them so the banner is the wide email shape.
async function wideFrame(file) {
  const W = 2048
  const srcH = 876
  const topH = 300
  const botH = 383
  const full = await sharp(file).resize(W, srcH).png().toBuffer()
  const top = await sharp(full).extract({ left: 0, top: 0, width: W, height: topH }).png().toBuffer()
  const bottom = await sharp(full)
    .extract({ left: 0, top: srcH - botH, width: W, height: botH })
    .png()
    .toBuffer()
  return sharp({ create: { width: W, height: topH + botH, channels: 3, background: '#ffffff' } })
    .composite([
      { input: top, left: 0, top: 0 },
      { input: bottom, left: 0, top: topH },
    ])
    .png()
    .toBuffer()
}

async function fitted(file, height) {
  const trimmed = await sharp(file).trim().png().toBuffer()
  const meta = await sharp(trimmed).metadata()
  const width = Math.round(meta.width * (height / meta.height))
  const input = await sharp(trimmed).resize(width, height).png().toBuffer()
  return { input, width, height }
}

const data = await eventData(eventId)
const start = new Date(data.start)
const end = data.end ? new Date(data.end) : undefined
const title = String(data.title)
const when = dateLine(start)
const hours = timeLine(start, end)
const place = data.location ? String(data.location) : ''
const owlFile = owls[data.decor]

const frame = await wideFrame(framePath(frameName))
const frameMeta = await sharp(frame).metadata()
const W = frameMeta.width

const drawText = await textRenderer()
const titleImg = await renderText(drawText, title, 84, '#111111', true)
const dateImg = await renderText(drawText, when, 46, '#111111', true)
const timeImg = await renderText(drawText, hours, 42, '#00205B', false)
const placeImg = place ? await renderText(drawText, place, 34, '#00205B', false) : null
const labelImg = await renderText(drawText, 'Sponsored by', 30, '#00205B', false)
const titleMeta = await sharp(titleImg).metadata()
const dateMeta = await sharp(dateImg).metadata()
const timeMeta = await sharp(timeImg).metadata()
const placeMeta = placeImg ? await sharp(placeImg).metadata() : { width: 0, height: 0 }
const labelMeta = await sharp(labelImg).metadata()

const layers = []
const titleY = 56
layers.push({ input: titleImg, left: Math.round((W - titleMeta.width) / 2), top: titleY })
const dateY = titleY + titleMeta.height + 18
layers.push({ input: dateImg, left: Math.round((W - dateMeta.width) / 2), top: dateY })

let blockBottom = dateY + dateMeta.height
if (owlFile) {
  const owl = await fitted(path.join(root, 'public/images/flyer', owlFile), 195)
  const textW = Math.max(timeMeta.width, placeMeta.width)
  const textH = timeMeta.height + (placeImg ? 12 + placeMeta.height : 0)
  const groupW = owl.width + 40 + textW
  const groupX = Math.round((W - groupW) / 2)
  const groupY = dateY + dateMeta.height + 28
  const textX = groupX + owl.width + 40
  const textY = groupY + Math.round((owl.height - textH) / 2)
  layers.push({ input: owl.input, left: groupX, top: groupY })
  layers.push({ input: timeImg, left: textX, top: textY })
  if (placeImg) {
    layers.push({ input: placeImg, left: textX, top: textY + timeMeta.height + 12 })
  }
  blockBottom = groupY + owl.height
} else {
  const textY = dateY + dateMeta.height + 18
  layers.push({ input: timeImg, left: Math.round((W - timeMeta.width) / 2), top: textY })
  if (placeImg) {
    layers.push({
      input: placeImg,
      left: Math.round((W - placeMeta.width) / 2),
      top: textY + timeMeta.height + 12,
    })
  }
  blockBottom = textY + timeMeta.height + (placeImg ? 12 + placeMeta.height : 0)
}

const siam = await fitted(path.join(root, 'public/images/branding/siam/logo-siam-blue.png'), 44)
const shell =
  data.sponsor === 'shell' ? await fitted(path.join(root, 'public/images/flyer/logo-shell-pecten.svg'), 50) : null
const gap = 16
const rowH = Math.max(siam.height, shell?.height ?? 0, labelMeta.height)
const marksW = shell ? siam.width + gap + 2 + gap + labelMeta.width + 12 + shell.width : siam.width
const marksX = Math.round((W - marksW) / 2)
const marksY = blockBottom + 40
const sepH = 30
layers.push({
  input: siam.input,
  left: marksX,
  top: marksY + Math.round((rowH - siam.height) / 2),
})
if (shell) {
  const sepX = marksX + siam.width + gap
  const labelX = sepX + 2 + gap
  const pectenX = labelX + labelMeta.width + 12
  const sep = await sharp({
    create: { width: 2, height: sepH, channels: 4, background: { r: 0, g: 32, b: 91, alpha: 0.35 } },
  })
    .png()
    .toBuffer()
  layers.push({ input: sep, left: sepX, top: marksY + Math.round((rowH - sepH) / 2) })
  layers.push({
    input: labelImg,
    left: labelX,
    top: marksY + Math.round((rowH - labelMeta.height) / 2),
  })
  layers.push({
    input: shell.input,
    left: pectenX,
    top: marksY + Math.round((rowH - shell.height) / 2),
  })
}

const outDir = path.join(root, 'out')
await mkdir(outDir, { recursive: true })
const outFile = path.join(outDir, `${eventId}-banner.png`)
// Trim the leaf ends so the email picture is a little less wide.
const side = 180
const composed = await sharp(frame).composite(layers).png().toBuffer()
const composedMeta = await sharp(composed).metadata()
await sharp(composed)
  .extract({
    left: side,
    top: 0,
    width: composedMeta.width - side * 2,
    height: composedMeta.height,
  })
  .png()
  .toFile(outFile)
console.log(outFile)
