// Contact sheet for inspecting an actor without their scene or frame.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { portraitPixels, portraitWidth as w, portraitHeight as h } from '../../../../src/art/portraitPixels.ts'
import { loadDraw } from './check-poses.mts'

type Draw = Awaited<ReturnType<typeof loadDraw>>

// One row per actor, one column per requested frame. Below each color drawing,
// compare the alpha silhouette with three broad values at half size.
export function reviewSheet(actors: Draw[], action: string, frames: number[]) {
  if (!actors.length || !frames.length || frames.some(f => !Number.isSafeInteger(f) || f < 0)) {
    throw Error('需提供绘制函数和从零开始的帧号')
  }
  const gap = 8
  const width = gap + (w + gap) * frames.length
  const height = gap + (h + h / 2 + gap) * actors.length
  const data = Buffer.alloc(width * height * 3, 245)
  actors.forEach((draw, row) => {
    frames.forEach((frame, column) => {
      const p = portraitPixels()
      draw(p, action, frame)
      const x0 = gap + column * (w + gap)
      const y0 = gap + row * (h + h / 2 + gap)
      const put = (x: number, y: number, r: number, g: number, b: number) => {
        const i = 3 * ((y0 + y) * width + x0 + x)
        data[i] = r
        data[i + 1] = g
        data[i + 2] = b
      }
      let opaque = 0
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = 4 * (y * w + x)
          if (!p.data[i + 3]) continue
          opaque++
          const r = p.data[i], g = p.data[i + 1], b = p.data[i + 2]
          put(x, y, r, g, b)
          if (x % 2 || y % 2) continue
          const luma = (299 * r + 587 * g + 114 * b) / 1000
          const value = luma < 85 ? 32 : luma < 170 ? 124 : 210
          put(x / 2, h + y / 2, 25, 24, 38)
          put((w + x) / 2, h + y / 2, value, value, value)
        }
      }
      const where = '第 ' + (row + 1) + ' 行，第 ' + frame + ' 帧'
      if (!opaque) throw Error(where + '全透明')
      if (opaque === w * h) throw Error(where + '全不透明，请传入去掉背景的角色绘制函数')
    })
  })
  return { data, width, height }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [output, spec, ...entries] = process.argv.slice(2)
  if (!output?.endsWith('.png') || !/^[a-z][\w-]*=\d+(,\d+)*$/i.test(spec) || !entries.length) {
    throw Error('用法：输出.png 动作=帧号,帧号 模块:导出函数 …（模块相对 src/art，不带扩展名）')
  }
  const [action, list] = spec.split('=')
  const frames = list.split(',').map(Number)
  const actors = await Promise.all(entries.map(entry => {
    if (!/^[\w/-]+:[\w$]+$/.test(entry)) throw Error('无效的模块:导出函数 ' + entry)
    const [file, name] = entry.split(':')
    return loadDraw('src/art/' + file + '.ts', name)
  }))
  const { data, width, height } = reviewSheet(actors, action, frames)
  const png = execFileSync('ffmpeg', [
    '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', width + 'x' + height,
    '-i', 'pipe:0', '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', 'pipe:1',
  ], { input: data, maxBuffer: data.length * 2 })
  writeFileSync(output, png, { flag: 'wx' })
  console.log(JSON.stringify({ output, rows: entries, action, columns: frames }))
}
