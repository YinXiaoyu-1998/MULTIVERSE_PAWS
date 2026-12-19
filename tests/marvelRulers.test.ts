import { deepEqual, equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { drawHulk, drawHulkCharacter, drawHulkFace } from '../src/art/marvelHulk'
import { drawMagneto, drawMagnetoCharacter, drawMagnetoFace } from '../src/art/marvelMagneto'
import { drawDoom, drawDoomCharacter, drawDoomFace } from '../src/art/marvelDoom'
import { portraitPixels, type PortraitPixels } from '../src/art/portraitPixels'

type Draw = (pixels: PortraitPixels, action: string, frame: number) => void

function render(draw: Draw, frame: number, action = 'signature') {
  const p = portraitPixels()
  draw(p, action, frame)
  return p
}

function pixelsOfColor(p: PortraitPixels, color: number, left = 0, top = 0) {
  const matches: [number, number][] = []
  for (let y = top; y < p.height; y++) {
    for (let x = left; x < p.width; x++) {
      const i = (y * p.width + x) * 4
      const rgb = (p.data[i] << 16) + (p.data[i + 1] << 8) + p.data[i + 2]
      if (p.data[i + 3] === 255 && rgb === color) matches.push([x, y])
    }
  }
  return matches
}

for (const [name, scene, actor, face, idle, signature, iris, nose] of [
  ['万磁王', drawMagneto, drawMagnetoCharacter, drawMagnetoFace, 48, 78, 0x0dc999, 0xbd6473],
  ['末日博士', drawDoom, drawDoomCharacter, drawDoomFace, 53, 92, 0xf07413, 0x8a4866],
  ['浩克', drawHulk, drawHulkCharacter, drawHulkFace, 45, 68, 0xf9610f, 0x58587d],
] as const) {
  test(`${name}的角色层透明，待机和招牌动作均回到初始姿势`, () => {
    equal(render(face, 0).data[3], 0)
    equal(render(actor, 0).data[3], 0)
    equal(render(scene, 0).data[3], 255)
    for (const draw of [scene, actor, face]) {
      const rest = render(draw, 0, 'idle').data
      deepEqual(render(draw, 0).data, rest)
      deepEqual(render(draw, idle - 1, 'idle').data, rest)
      deepEqual(render(draw, signature - 1).data, rest)
    }
  })

  const masked = scene === drawDoom
  test(name + (masked ? '全程戴铁面，口鼻被覆盖且眼睛完整可见' : '的头盔和动作前景不遮挡眼睛与鼻子'), () => {
    for (const [action, frames] of [['idle', idle], ['signature', signature]] as const) {
      for (let f = 0; f < frames; f++) {
        const bare = render(face, f, action)
        const dressed = render(scene, f, action)
        const bareNose = pixelsOfColor(bare, nose)
        ok(bareNose.length > 0)
        if (f === 0) ok(pixelsOfColor(bare, iris).length > 0)
        const label = action + ' ' + f
        for (const color of masked ? [iris, 0xffdc26, 0xad371a] : [iris, nose]) {
          deepEqual(pixelsOfColor(dressed, color), pixelsOfColor(bare, color), label)
        }
        if (masked) {
          // Exclude the ear, which shares the colour of the whisker follicles.
          const [x, y] = bareNose[0]
          for (const color of [nose, 0xffbc9b, 0x995263, 0xffceb2]) {
            equal(pixelsOfColor(dressed, color, 0, y - 12).length, 0, label)
          }
          const cap = pixelsOfColor(dressed, 0x364768)
          ok(cap.some(([u, v]) => Math.abs(u - x) < 5 && Math.abs(v - y) < 3), label)
          const grille = pixelsOfColor(dressed, 0x536687, x + 5, y + 11)
          ok(grille.filter(([u, v]) => u < x + 27 && v < y + 20).length > 10, label)
        }
      }
    }
  })
}

test('万磁王先抬爪，再把废铁拉向上方', () => {
  const fingers = (frame: number) => pixelsOfColor(render(drawMagnetoCharacter, frame), 0xe3a6cf, 89)[0]
  const hotMetal = (frame: number) => pixelsOfColor(render(drawMagneto, frame), 0xffbbe3, 89)
  ok(fingers(16)[1] < fingers(0)[1])
  equal(hotMetal(16).length, 0)
  ok(fingers(34)[1] < fingers(16)[1])
  ok(hotMetal(34).length > 0)
  ok(hotMetal(34)[0][1] < fingers(34)[1] - 25)
  ok(hotMetal(50)[0][1] > hotMetal(34)[0][1])
  equal(hotMetal(72).length, 0)
})

test('末日博士先翻掌，再点火。黑焰向上升腾，收爪后熄灭', () => {
  const hand = (frame: number) => render(drawDoomCharacter, frame)
  const fire = (frame: number) => pixelsOfColor(hand(frame), 0x030912)
  const firelight = (frame: number) => pixelsOfColor(hand(frame), 0x84ff38)
  const glove = (f: number) => pixelsOfColor(hand(f), 0x343457).find(([x,y])=>x<35 && y>86)!
  ok(glove(22)[1] < glove(0)[1]-15)
  equal(fire(23).length, 0)
  ok(fire(24).length > 0)
  ok(fire(46).length > 5*fire(28).length)
  ok(fire(46)[0][1] < 52)
  ok(firelight(46).length > 200)
  ok(firelight(46).some(([x,y])=>x>55 && y<85), 'green reflection on face')
  ok(fire(68).length < fire(60).length)
  equal(fire(71).length, 0)
  equal(firelight(71).length, 0)
  ok(glove(86)[1] > glove(70)[1])
})

test('末日博士的火焰根部随手心移动，掌甲不会和火焰脱节', () => {
  for (let frame = 24; frame <= 70; frame++) {
    const pose = render(drawDoomCharacter, frame)
    const root = pixelsOfColor(pose, 0x030912).at(-1)!
    const [x,y] = root
    ok(x>12 && x<47 && y>98 && y<120, 'fire base at '+frame)
    const metal = pixelsOfColor(pose,0x343457)
    ok(metal.some(([u,v])=>v>y && v-y<17 && Math.abs(x-u)<10), 'palm under flame at '+frame)
  }
})

test('浩克拳头加速下砸，指节受压后复原，碎石只在触地后飞出', () => {
  const knuckles = (frame: number) => pixelsOfColor(render(drawHulkCharacter, frame), 0xdeff87)[0][1]
  const debris = (frame: number) => pixelsOfColor(render(drawHulk, frame), 0xb3cabe, 94)
  ok(knuckles(22) < knuckles(0))
  ok(knuckles(30) - knuckles(28) > knuckles(28) - knuckles(26))
  equal(debris(29).length, 0)
  ok(knuckles(30) > 100)
  ok(debris(30).some(([, y]) => y >= 135))
  ok(knuckles(30) > knuckles(34))
  equal(knuckles(34), knuckles(36))
  ok(debris(36)[0][1] < debris(30)[0][1])
  equal(debris(56).length, 0)
})
