import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPoses } from '../.agents/skills/paws-character-artist/scripts/check-poses.mts'
import {
  drawIronMan, drawIronManCharacter, drawIronManFace, drawIronManHelmet, drawIronManHead, ironPose,
} from '../src/art/marvelIronMan'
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

test('Iron Man returns to closed idle on all layers', () => {
  for (const [action, frames] of [['idle',41],['signature',80]] as const) {
    const stats = checkPoses(drawIronManCharacter, action, frames)
    assert.equal(stats.lastToFirst, 0)
    assert.ok(stats.distinct >= (action === 'signature' ? 68 : 10))
    for (const draw of [drawIronMan, drawIronManHead, drawIronManFace, drawIronManHelmet]) {
      const rest = paint(draw, 'idle', 0).data
      assert.deepEqual(paint(draw, action, 0).data, rest)
      assert.deepEqual(paint(draw, action, frames-1).data, rest)
    }
  }
})

test('closed helmet covers ears, whiskers and chin in idle and after relatching', () => {
  for (const [action, frames] of [['idle',41],['signature',80]] as const) {
    for (let frame=0;frame<frames;frame++) {
      const {head,sides,ears,visor,jaw,light} = ironPose(action,frame)
      if (action === 'signature' && frame>7 && frame<70) {
        assert.equal(light,0)
        continue
      }
      assert.deepEqual([sides,ears,visor,jaw],[1,1,1,1])
      const helmet = paint(drawIronManHelmet,action,frame)
      assert.deepEqual(paint(drawIronManHead,action,frame).data,helmet.data)
      const scene = paint(drawIronMan,action,frame)
      for (const [u,v] of [[60,61],[98,61],[85,76]]) {
        const [x,y] = head(u,v).map(Math.round)
        assert.deepEqual(rgba(scene,x,y),rgba(helmet,x,y))
        if (v===61 && (action==='idle'||frame>=74)) {
          assert.equal(light,1)
          assert.ok(rgba(scene,x,y)[2]>220)
        }
      }
    }
  }
})

test('the visor opens only for the signature, revealing both eyes and the short muzzle', () => {
  const pose = (f: number) => ironPose('signature',f)
  assert.ok(pose(9).jaw<1 && pose(9).visor===1)
  assert.ok(pose(17).visor>0 && pose(17).visor<1)
  assert.equal(pose(25).visor,0)
  for(let f=28;f<=51;f++){
    const {head,visor,jaw,ears,sides} = pose(f)
    assert.deepEqual([visor,jaw,ears,sides],[0,0,0,0])
    const bare = paint(drawIronManFace,'signature',f)
    const scene = paint(drawIronMan,'signature',f)
    for (const [u,v] of [[60,66],[98,64],[84,80]]) {
      const [x,y] = head(u,v).map(Math.round)
      for(let i=x-2;i<=x+2;i++)for(let j=y-2;j<=y+2;j++){
        assert.equal(rgba(bare,i,j)[3],255)
        assert.deepEqual(rgba(scene,i,j),rgba(bare,i,j))
      }
    }
  }
  assert.ok(pose(57).ears>pose(57).visor)
  assert.ok(pose(67).visor===1 && pose(67).jaw<1)
  assert.equal(pose(70).jaw,1)
  assert.equal(pose(74).light,1)
})

test('the seated gold faceplate is wider than tall and the nose sits just under the lenses', () => {
  const p=paint(drawIronManHelmet,'idle',0)
  const gold=[]
  for (let y=0;y<p.height;y++) for(let x=32;x<116;x++){
    const [r,g,b]=rgba(p,x,y)
    if (r===255 && g===207 && b===72) gold.push([x,y])
  }
  const span=(axis: number)=>Math.max(...gold.map(xy=>xy[axis]))-Math.min(...gold.map(xy=>xy[axis]))
  assert.ok(span(0)>span(1))
  assert.deepEqual(rgba(p,85,76),[130,20,54,255])
})

test('the visor travels over the ears and behind the head without sitting on the brow', () => {
  const topOfHead = (p: PortraitPixels, y: number) =>
    p.data.subarray(4 * (p.width * y + 48), 4 * (p.width * y + 86))

  // The rim crosses the top of the canvas in both directions. The fur
  // then occludes the plate while it is still travelling behind the ears.
  for (const f of [18, 60]) {
    const helmet = paint(drawIronManHelmet, 'signature', f)
    assert.ok(topOfHead(helmet, 0).some(channel => channel > 0))
  }
  for (const f of [22, 57]) {
    const helmet = paint(drawIronManHelmet, 'signature', f)
    const head = paint(drawIronManHead, 'signature', f)
    const face = paint(drawIronManFace, 'signature', f)
    const [x, y] = ironPose('signature', f).head(66, 31).map(Math.round)
    assert.equal(rgba(helmet, x, y)[3], 255)
    assert.notDeepEqual(rgba(helmet, x, y), rgba(face, x, y))
    assert.deepEqual(rgba(head, x, y), rgba(face, x, y))
  }

  for (let f = 25; f <= 54; f++) {
    const helmet = paint(drawIronManHelmet, 'signature', f)
    const head = paint(drawIronManHead, 'signature', f)
    const face = paint(drawIronManFace, 'signature', f)
    for (let y = 0; y < 50; y++) {
      assert.ok(topOfHead(helmet, y).every(channel => channel === 0), 'helmet at frame ' + f)
      assert.deepEqual(topOfHead(head, y), topOfHead(face, y), 'forehead at frame ' + f)
    }
  }
})
