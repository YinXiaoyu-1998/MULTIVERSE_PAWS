import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkPoses } from '../.agents/skills/paws-character-artist/scripts/check-poses.mts'
import { cyberpunkPortraits as portraits, type StudyCard } from '../src/art/portraits'
import { portraitPixels } from '../src/art/portraitPixels'
import { drawVCharacter, drawJohnnyCharacter, drawJudyCharacter } from '../src/art/cyberpunk2077'
import { drawPanamCharacter } from '../src/art/badlands'
import { drawJackieCharacter, drawTakemuraCharacter } from '../src/art/partners'
import { drawRogueCharacter, drawAltCharacter, drawEvelynCharacter } from '../src/art/legends'
import { drawSmasherCharacter, drawSongbirdCharacter, drawReedCharacter } from '../src/art/phantom'

function draw(card: StudyCard, pose: 'idle' | 'signature', frame: number) {
  const p = portraitPixels()
  card.draw(p, pose, frame)
  return p
}

function color(card: StudyCard, frame: number, x: number, y: number) {
  const { width, data } = draw(card, 'signature', frame)
  const start = 4 * (y * width + x)
  return Buffer.from(data.slice(start, start + 3)).toString('hex')
}

const actors = [
  drawJackieCharacter, drawPanamCharacter, drawTakemuraCharacter,
  drawRogueCharacter, drawAltCharacter, drawEvelynCharacter,
  drawSmasherCharacter, drawSongbirdCharacter, drawReedCharacter,
  drawVCharacter, drawJohnnyCharacter, drawJudyCharacter,
]
for (const [j, card] of portraits.entries()) {
  test(card.name + ' moves without the scenery and rejoins idle', () => {
    const rest = draw(card, 'idle', 0)
    for (const pose of ['idle', 'signature'] as const) {
      const { frames, still } = card.timing[pose]
      assert.ok(still >= 0 && still < frames)
      const stats = checkPoses(actors[j], pose, frames)
      assert.equal(stats.lastToFirst, 0)
      assert.ok(stats.distinct > 3)
      assert.deepEqual(draw(card, pose, 0).data, rest.data)
      assert.deepEqual(draw(card, pose, frames - 1).data, rest.data)
    }
  })
}

test('portrait gestures have a distinct approach and contact', () => {
  const [v, johnny, judy] = portraits.slice(9)
  // Ear flick precedes the turn of the muzzle.
  assert.notEqual(color(v, 2, 102, 29), color(v, 0, 102, 29))
  assert.equal(color(v, 2, 49, 85), 'ffffe0')
  assert.equal(color(v, v.timing.signature.still, 49, 85), '0c0a23')
  // The silver paw reaches the glasses before the eye is exposed.
  assert.equal(color(johnny, 9, 38, 69), '8195b6')
  assert.notEqual(color(johnny, 9, 66, 57), 'c35833')
  assert.equal(color(johnny, johnny.timing.signature.still, 66, 57), 'c35833')
  // The paw presses the dial before it rolls to the left.
  assert.equal(color(judy, 6, 95, 124), 'ffcdc0')
  assert.equal(color(judy, judy.timing.signature.still, 68, 129), 'baffff')
})

test('the fist moves forward, the glove turns the wheel, and noodles lift off the bowl', () => {
  const [jackie, panam, goro] = portraits
  assert.equal(color(jackie, 5, 48, 86), '8b3843')
  assert.equal(color(jackie, 11, 48, 86), 'ff9a45')
  assert.equal(color(panam, 0, 107, 114), '362039')
  assert.equal(color(panam, 15, 107, 114), '9b5355')
  assert.equal(color(goro, 16, 39, 110), 'ffe470')
  assert.equal(color(goro, 22, 40, 100), 'ff9d45')
  assert.equal(color(goro, 32, 39, 110), '110c24')
})

test('the coin descends, the data link lights up, and the wink closes one eyelid', () => {
  const [rogue, alt, evelyn] = portraits.slice(3)
  assert.equal(color(rogue, 15, 23, 42), 'ffcd39')
  assert.equal(color(rogue, 21, 30, 92), 'ffcd39')
  assert.equal(color(alt, 17, 83, 58), 'ffffed')
  assert.equal(color(evelyn, 15, 49, 60), '0d0920')
  assert.equal(color(evelyn, 22, 49, 60), 'c42285')
})

test('the jaw opens, the swallow takes flight, and the earpiece activates', () => {
  const [adam, song, reed] = portraits.slice(6)
  assert.equal(color(adam, 12, 67, 116), 'ff2638')
  assert.equal(color(song, 25, 118, 41), '38f5fe')
  assert.equal(color(reed, 17, 108, 64), '38f5fe')
})

test('each portrait has a breed and a brief, individual design rationale', () => {
  for (const card of portraits) {
    assert.ok(card.breed.endsWith(card.species === '狗' ? '犬' : '猫'))
    const length = card.reason.match(/\p{Script=Han}/gu)?.length ?? 0
    assert.ok(length >= 20 && length <= 30, card.name)
  }
  assert.equal(new Set(portraits.map(card => card.reason)).size, portraits.length)
})
