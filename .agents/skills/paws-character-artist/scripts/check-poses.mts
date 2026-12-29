import { createHash } from 'node:crypto'
import { realpathSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { portraitWidth, portraitHeight, portraitPixels, type PortraitPixels } from '../../../../src/art/portraitPixels.ts'

type Draw = (p: PortraitPixels, action: string, frame: number) => void

// Compare rendered pixels, including the last-to-first transition of a loop.
function changed(a: Uint8ClampedArray, b: Uint8ClampedArray) {
  let pixels = 0
  for (let i = 0; i < a.length; i += 4) {
    if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) pixels++
  }
  return pixels
}

// Exact holds only. A held torso with moving ears still needs a visual check.
function heldFrames(deltas: number[]) {
  const holds: [number, number][] = []
  for (let i = 0; i < deltas.length; i++) {
    if (deltas[i] !== 0) continue
    const start = i
    while (deltas[i + 1] === 0) i++
    holds.push([start, i + 1])
  }
  return holds
}

export function checkPoses(draw: Draw, action: string, frames: number) {
  if (!action || !Number.isSafeInteger(frames) || frames < 1) throw Error('需指定动作和正整数帧数')
  if ((action === 'still') !== (frames === 1)) throw Error('单帧只用于 still=1，动作至少需要两帧')
  const hashes = new Set<string>()
  const deltas: number[] = []
  let first: Uint8ClampedArray | undefined
  let last: Uint8ClampedArray | undefined
  for (let frame = 0; frame < frames; frame++) {
    const p = portraitPixels()
    draw(p, action, frame)
    // The illustration fills the upper window of a taller printed card.
    if (p.width !== portraitWidth || p.height !== portraitHeight || p.data.length !== portraitWidth * portraitHeight * 4)
      throw Error('画布与原画规格不同')
    if (!p.data.some((v, i) => i % 4 === 3 && v)) throw Error(`${action} 第 ${frame} 帧全透明`)
    const repeat = portraitPixels()
    draw(repeat, action, frame)
    if (changed(p.data, repeat.data)) throw Error(`${action} 第 ${frame} 帧重绘不一致`)
    hashes.add(createHash('sha256').update(p.data).digest('hex'))
    first ??= p.data
    if (last) deltas.push(changed(last, p.data))
    last = p.data
  }
  if (frames > 1 && hashes.size === 1) throw Error(action + ' 没有像素变化')
  return {
    action,
    frames,
    distinct: hashes.size,
    deltas,
    holds: heldFrames(deltas),
    lastToFirst: changed(last!, first!),
  }
}

export async function loadDraw(file: string, name: string): Promise<Draw> {
  const root = realpathSync(fileURLToPath(new URL('../../../../src/art/', import.meta.url)))
  const path = realpathSync(file)
  if (!path.startsWith(root + sep) || !path.endsWith('.ts')) throw Error('只从项目 src/art 加载绘制模块')
  const draw = (await import(pathToFileURL(path).href))[name]
  if (typeof draw !== 'function') throw Error('找不到导出的绘制函数 ' + name)
  return draw
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [file, name, ...actions] = process.argv.slice(2)
  if (!file || !name || !actions.length) throw Error('需要 src/art/文件.ts 导出函数名 动作=帧数 …')
  const draw = await loadDraw(file, name)
  for (const spec of actions) {
    const [action, count] = spec.split('=')
    if (!/^[a-z][\w-]*=\d+$/i.test(spec)) throw Error('参数格式应为 动作=帧数')
    console.log(JSON.stringify(checkPoses(draw, action, Number(count))))
  }
}
