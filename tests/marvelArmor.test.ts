import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPoses } from '../.agents/skills/paws-character-artist/scripts/check-poses.mts'
import {
  capPose, drawCap, drawCapCharacter, drawCapFace,
  drawThor, drawThorCharacter, drawThorFace, thorPose,
} from '../src/art/marvelArmor'
import { portraitPixels, type PortraitPixels } from '../src/art/portraitPixels'

const paint = (
  draw: (p: PortraitPixels, action: string, frame: number) => void,
  action: string,
  frame: number,
) => {
  const pixels = portraitPixels()
  draw(pixels, action, frame)
  return pixels
}

function rgba(pixels: PortraitPixels, x: number, y: number) {
  return Array.from(pixels.data.subarray((y * pixels.width + x) * 4, (y * pixels.width + x) * 4 + 4))
}

const clips = [
  ['Captain America', drawCap, drawCapCharacter, 47, 88, drawCapFace, capPose, [[62,64],[24,77]]],
  ['Thor', drawThor, drawThorCharacter, 53, 70, drawThorFace, thorPose, [[94,58],[131,70]]],
] as const

const white = [255,255,244,255]

for (const [name, draw, character, idle, signature, face, pose, landmarks] of clips) {
  test(`${name} closes the idle and signature clips on the same artwork`, () => {
    assert.equal(checkPoses(character, 'idle', idle).lastToFirst, 0)
    const frames = checkPoses(character, 'signature', signature)
    assert.equal(frames.lastToFirst, 0)
    assert.ok(frames.distinct > 0.85*signature)
    const rest = paint(draw, 'idle', 0).data
    assert.deepEqual(paint(draw, 'idle', idle - 1).data, rest)
    assert.deepEqual(paint(draw, 'signature', 0).data, rest)
    assert.deepEqual(paint(draw, 'signature', signature - 1).data, rest)
  })

  test(`${name} keeps the eye and nose clear through the full gesture`, () => {
    const rest = paint(face, 'idle', 0)
    assert.equal(rgba(rest, 74, 141)[3], 0)
    assert.deepEqual(paint(face, 'idle', idle - 1).data, rest.data)
    assert.deepEqual(paint(face, 'signature', signature - 1).data, rest.data)
    for (let frame = 0; frame < signature; frame++) {
      const scene = paint(draw, 'signature', frame)
      const bare = paint(face, 'signature', frame)
      const { head } = pose('signature', frame)
      for (const [u,v] of landmarks) {
        const [x,y] = head(u,v).map(Math.round)
        for (let i = x - 2; i <= x + 2; i++) {
          for (let j = y - 2; j <= y + 2; j++) {
            const pixel = rgba(bare,i,j)
            assert.equal(pixel[3], 255)
            assert.deepEqual(rgba(scene,i,j), pixel, 'occlusion at frame ' + frame)
          }
        }
      }
    }
  })
}

const hits = [18,29,42,56]

test('Captain America holds the shield up through four distinct impacts before lowering it', () => {
  const pose = (f: number) => capPose('signature',f)
  const rest = pose(0)
  const raise = pose(16)
  assert.ok(raise.shield[1] < rest.shield[1])
  assert.ok(pose(18).shield[0] < raise.shield[0] && pose(18).shield[1] < raise.shield[1])
  const contacts: number[] = []
  for (let f=0; f<88; f++) {
    const { shield:[x,y], impact } = pose(f)
    if (impact) contacts.push(f)
    if (f>=18 && f<=65) {
      assert.ok(y<120, 'guard dropped during volley at '+f)
      assert.deepEqual(rgba(paint(drawCap,'signature',f),x-2,y),white)
    }
  }
  assert.deepEqual(contacts,hits)
  assert.ok(pose(77).shield[1] > pose(65).shield[1])
  const points = new Set<string>()
  for (const hit of hits) {
    const { shield:[x,y], radius, face, bullet, flare } = pose(hit)
    assert.ok(bullet)
    const { cx,cy } = bullet
    assert.deepEqual([bullet.tipX,bullet.tipY],[cx,cy])
    assert.ok(Math.hypot((cx-x)/face,(cy-y)/radius)<1)
    points.add([cx-x,cy-y].join(','))
    assert.deepEqual(rgba(paint(drawCap,'signature',hit),cx,cy),white)
    const recoil = pose(hit+3)
    const recovery = pose(hit+8)
    assert.ok(recoil.shield[1]>y && recoil.shield[1]>recovery.shield[1])
    assert.ok(recoil.shield[0]!==x && recoil.shield[0]!==recovery.shield[0])
    assert.ok(recoil.flare<flare && recoil.bullet!.sparks>bullet.sparks)
    assert.ok(pose(hit+3).recoil>pose(hit+4).recoil)
    assert.ok(pose(hit+4).shoulder>pose(hit+3).shoulder)
    assert.ok(pose(hit+5).ear<pose(hit+4).ear && pose(hit+5).ear<pose(hit+7).ear)
  }
  assert.equal(points.size,4)
})

// Measure the rendered brass, independent of the white streak and impact sparks.
function slug(frame: number) {
  const { data, width } = paint(drawCapCharacter,'signature',frame)
  let x=0, y=0, count=0
  for (let i=0; i<data.length; i+=4) {
    if (data[i]!==255 || data[i+1]!==219 || data[i+2]!==57) continue
    x += i/4%width
    y += Math.floor(i/4/width)
    count++
  }
  assert.ok(count>10, 'missing bullet at frame '+frame)
  return { x:x/count, y:y/count }
}

test('each brass slug approaches the shield, turns and departs on a new trajectory', () => {
  for (const hit of hits) {
    const { cx,cy } = capPose('signature',hit).bullet!
    const [inbound,near,contact,away,outbound] = [-3,-1,0,1,3].map(d=>slug(hit+d))
    const distance = (p: ReturnType<typeof slug>) => Math.hypot(p.x-cx,p.y-cy)
    assert.ok(distance(inbound)>distance(near) && distance(near)>distance(contact))
    assert.ok(distance(contact)<9)
    assert.ok(distance(outbound)>distance(away) && distance(away)>distance(contact))
    const ix = cx-inbound.x, iy = cy-inbound.y
    const ox = outbound.x-cx, oy = outbound.y-cy
    assert.ok((ix*ox+iy*oy)/(distance(inbound)*distance(outbound)) < 0.15)
    for (const frame of [hit-1,hit+2]) {
      const { tipX,tipY,direction } = capPose('signature',frame).bullet!
      const scene = paint(drawCap,'signature',frame)
      const trailX = Math.round(tipX-17*Math.cos(direction))
      const trailY = Math.round(tipY-17*Math.sin(direction))
      const pixels = [-1,0,1].flatMap(dx=>[-1,0,1].map(dy=>rgba(scene,trailX+dx,trailY+dy)))
      assert.ok(pixels.some(pixel=>pixel.every((c,i)=>c===white[i])), 'missing streak at '+frame)
    }
  }
})

test('Thor grips the shaft across four fingers with the thumb on top and the wrist angled away', () => {
  const amber = [255,156,33,255], leather = [166,65,46,255], thumb = [255,227,175,255]
  for (let frame = 0; frame < 70; frame++) {
    const { handX, handY, elbowX, elbowY, hammer } = thorPose('signature',frame)
    const scene = paint(drawThor,'signature',frame)
    const sample = (dx: number, dy: number) => {
      const [x,y] = hammer(handX+dx,handY+dy)
      return rgba(scene,Math.round(x),Math.round(y))
    }
    for (const y of [-9,-2,5]) assert.deepEqual(sample(-8,y),amber)
    assert.deepEqual(sample(-6,12),amber)
    assert.deepEqual(sample(0,0),amber)
    assert.deepEqual(sample(5,-11),thumb)
    assert.deepEqual(sample(0,-19),leather)
    assert.deepEqual(sample(0,23),leather)
    const [x,y] = hammer(handX,handY+1)
    const dx=elbowX-handX, dy=elbowY-handY
    const sine = ((y-handY)*dx-(x-handX)*dy)/Math.hypot(dx,dy)
    assert.ok(sine > 0.65, 'forearm too close to the handle at ' + frame)
  }
})

test('Thor locks the hammer above his grip before lightning reaches its head', () => {
  const rest = thorPose('signature', 0)
  const raise = thorPose('signature', 28)
  const hit = thorPose('signature', 34)
  assert.ok(thorPose('signature',10).handY > rest.handY)
  assert.ok(raise.handY < rest.handY)
  assert.equal(raise.strike, false)
  assert.deepEqual(hit.hammer(hit.handX, hit.handY), [hit.handX, hit.handY])
  assert.ok(hit.strike && hit.call > raise.call)
  const [x, y] = hit.hammer(hit.handX, hit.handY - 25).map(Math.round)
  const character = paint(drawThorCharacter, 'signature', 34)
  const scene = paint(drawThor, 'signature', 34)
  assert.equal(rgba(character, x, y)[3], 255)
  assert.deepEqual(rgba(scene, x, y), rgba(character, x, y))
  for (let frame = 30; frame <= 40; frame++) {
    const { handX, handY, hammer } = thorPose('signature',frame)
    const [u,v] = hammer(handX,handY-46).map(Math.round)
    const full = paint(drawThor,'signature',frame)
    const bolt = [56,236,255,255]
    if (frame >= 32 && frame <= 38) {
      assert.deepEqual(rgba(full,u,v-4),bolt)
      assert.deepEqual(rgba(full,u+1,v-4),white)
      assert.deepEqual(rgba(full,u+18,v-14),bolt)
      assert.deepEqual(rgba(full,u,v),[183,250,255,255])
    } else assert.notDeepEqual(rgba(full,u,v-4),bolt)
  }
  assert.ok(thorPose('signature', 42).handY > hit.handY)
})
