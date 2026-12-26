import assert from 'node:assert/strict'
import { test } from 'node:test'
import { portraitPixels } from '../src/art/portraitPixels'
import { ninjaStudies } from '../src/art/ninja'

type Hue = (r: number, g: number, b: number) => boolean

function marks(name: typeof ninjaStudies[number]['name'], hue: Hue, x0: number, y0: number, x1: number, y1: number) {
  const { actor } = ninjaStudies.find(card => card.name === name)!
  return (frame: number) => {
    const p = portraitPixels()
    actor(p, 'signature', frame)
    let count = 0, left = p.width, top = p.height, right = -1, bottom = -1
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const at = 4 * (y * p.width + x)
        if (!p.data[at+3] || !hue(p.data[at],p.data[at+1],p.data[at+2])) continue
        count++
        left = Math.min(left,x)
        right = Math.max(right,x)
        top = Math.min(top,y)
        bottom = y
      }
    }
    return { count, left, right, top, bottom }
  }
}

const red: Hue = (r,g,b) => r>180 && g<100 && b<130
const gold: Hue = (r,g,b) => r>225 && g>195 && b<105
const blue: Hue = (r,g,b) => r<110 && g>97 && b>184

test('Naruto compacts the sphere before raising it clear of his blue eyes', () => {
  const orb = marks('漩涡鸣人',(r,g,b)=>r<177 && g>158 && b>201,14,73,64,148)
  const iris = marks('漩涡鸣人',blue,59,52,85,78)
  assert.ok(orb(10).count < orb(0).count)
  for (let f=21; f<=27; f++) {
    assert.ok(orb(f).count > 550)
    assert.ok(iris(f).count > 45)
    assert.ok(orb(f).left < iris(f).left - 25)
  }
})

test('Minato turns the wrapped grip forward and brings it down on the return', () => {
  const wrap = marks('波风水门',(r,g,b)=>r===214 && g===135 && b===55,55,104,114,154)
  assert.ok(wrap(10).left > wrap(0).left)
  for (let f=17; f<=23; f++) {
    assert.ok(wrap(f).count > 0 && wrap(f).left < wrap(0).left-15)
    assert.ok(wrap(f).bottom < wrap(33).top)
  }
})

test('Sasuke gathers lightning as Itachi waits with closed eyes before releasing a crow', () => {
  const bolt = marks('宇智波佐助',(r,g,b)=>r>233 && g>247 && b<247,17,97,58,139)
  assert.equal(bolt(10).count,0)
  assert.ok(bolt(19).count > 300 && bolt(19).top < bolt(15).top)
  assert.ok(bolt(27).count < bolt(19).count/2)
  const iris = marks('宇智波鼬',red,37,53,95,76)
  const crow = marks('宇智波鼬',(r,g,b)=>r===16 && g===13 && b===36,78,90,139,135)
  assert.equal(iris(10).count,0)
  assert.ok(iris(19).count > 20 && crow(23).count > crow(33).count+60)
})

test('Sakura foreshortens her glove and Tsunade holds the table after striking', () => {
  const glove = marks('春野樱',(r,g,b)=>b>40 && r<146 && g<86 && b>g*1.45,55,82,137,155)
  assert.ok(glove(19).count > glove(10).count*1.7)
  const paw = marks('纲手',(r,g,b)=>r===209 && g===122 && b===54,14,99,75,148)
  assert.ok(paw(15).bottom < paw(0).bottom-10)
  for (let f=22; f<=32; f++) assert.ok(paw(f).bottom >= 146)
})

test('Kakashi raises the plate before showing the red eye and Hinata pushes past her sleeve', () => {
  const plate = marks('旗木卡卡西',(r,g,b)=>r>206 && g>220 && b>220,44,17,93,68)
  const iris = marks('旗木卡卡西',red,63,44,97,80)
  assert.ok(plate(23).top < plate(15).top-12)
  assert.ok(iris(23).count < 5 && iris(27).count > 50)
  const palm = marks('日向雏田',blue,72,70,137,149)
  assert.ok(palm(23).top < palm(15).top-40)
  assert.ok(palm(27).right > palm(15).right+20)
})

test('Shikamaru lifts the king before setting it down and keeps the same grip', () => {
  const king = marks('奈良鹿丸',gold,45,95,127,142)
  const grip = marks('奈良鹿丸',(r,g,b)=>r===228 && g===151 && b===86,45,86,132,127)
  for (let f=17; f<=39; f++) {
    assert.equal(king(f).left - grip(f).left,3)
    assert.equal(king(f).top - grip(f).bottom,2)
  }
  assert.ok(king(25).top < king(17).top)
  assert.ok(king(33).left < king(17).left-30)
  assert.deepEqual(king(33),king(39))
})

test('Orochimaru tests the air twice, Gaara raises sand and Jiraiya laughs in two beats', () => {
  const tongue = marks('大蛇丸',(r,g,b)=>r>170 && g<145 && b<159,70,88,127,148)
  assert.equal(tongue(15).count,0)
  assert.ok(tongue(27).bottom > tongue(36).bottom && tongue(40).bottom > tongue(36).bottom)
  const sand = marks('我爱罗',gold,110,43,138,136)
  assert.ok(sand(27).count > sand(19).count*2 && sand(27).top < sand(19).top)
  const smile = marks('自来也',(r,g,b)=>r===254 && g===114 && b===114,50,70,100,109)
  assert.ok(smile(19).bottom > smile(27).bottom && smile(33).bottom > smile(27).bottom)
})

test('the compressed spiral keeps a luminous centre and Minato’s long forelock trails the dash', () => {
  const core = marks('漩涡鸣人',(r,g,b)=>r===255 && g===253 && b===225,18,134,28,142)
  for(const frame of [8,9,10,11]) assert.ok(core(frame).count >= 8)
  const forelock = marks('波风水门',(r,g,b)=>r>240 && g>190 && b<116,70,40,124,112)
  assert.ok(forelock(16).bottom > forelock(0).bottom)
  assert.ok(forelock(20).left < forelock(11).left-5)
  assert.deepEqual(forelock(43),forelock(0))
})

test('Sasuke sights along the attack while Itachi lifts a ringed paw to let the crow go', () => {
  const gaze = marks('宇智波佐助',red,50,54,86,84)
  assert.ok(gaze(7).left < gaze(0).left)
  assert.ok(gaze(19).left > gaze(7).right)
  const ring = marks('宇智波鼬',(r,g,b)=>r===236 && g===173 && b===114,18,95,71,139)
  assert.ok(ring(8).top > ring(0).top)
  assert.ok(ring(20).top < ring(15).top && ring(25).left > ring(0).right)
  assert.deepEqual(ring(46),ring(0))
})

test('Sakura’s eyes track the advance and Tsunade’s forehead seal flares after impact', () => {
  const gaze = marks('春野樱',(r,g,b)=>r<122 && b>65 && g>120,59,44,97,83)
  assert.ok(gaze(10).left > gaze(0).left && gaze(16).left < gaze(0).left)
  assert.ok(gaze(16).bottom > gaze(10).bottom+10)
  const seal = marks('纲手',(r,g,b)=>b>115 && r>100 && g<170 && b>g*1.5,18,20,116,55)
  assert.ok(seal(16).bottom < seal(22).bottom)
  assert.ok(seal(25).count > seal(22).count*1.4)
  assert.ok(seal(36).count < seal(25).count)
})

test('the uncovered eye sharpens as Kakashi lifts the plate and both pale pupils disappear under Hinata’s lids', () => {
  const visible = marks('旗木卡卡西',(r,g,b)=>r===255 && g===253 && b===225,20,52,67,70)
  assert.ok(visible(14).count > visible(0).count)
  assert.ok(visible(23).count > visible(14).count*1.8)
  const pupil: Hue = (r,g,b)=>r===140 && g===119 && b===202
  for(const [left,right] of [[41,75],[80,110]]) {
    const iris = marks('日向雏田',pupil,left,54,right,91)
    assert.ok(iris(0).count > 25 && iris(13).count > 25)
    assert.ok(iris(8).count < iris(0).count*.1)
  }
})

test('Shikamaru’s earring follows his lifted head and Orochimaru’s golden eye leads his tongue', () => {
  const hoop = marks('奈良鹿丸',gold,86,20,134,53)
  assert.ok(hoop(12).top > hoop(0).top)
  assert.ok(hoop(21).top < hoop(12).top-10)
  assert.ok(hoop(21).right > hoop(26).right)
  const gaze = marks('大蛇丸',(r,g,b)=>r>230 && g>175 && b<90,56,42,109,75)
  assert.ok(gaze(13).left < gaze(0).left)
  assert.ok(gaze(27).left > gaze(13).right)
})

test('Gaara lifts his gaze behind the sand and Jiraiya extends both toes before the laugh', () => {
  const jade = marks('我爱罗',(r,g,b)=>r<45 && g>115 && b>100,10,51,90,79)
  assert.ok(jade(7).top > jade(0).top)
  assert.ok(jade(28).top < jade(7).top-5)
  const toes = marks('自来也',(r,g,b)=>r===255 && g===225 && b===169,5,76,55,137)
  assert.ok(toes(15).count > toes(6).count*2)
  assert.ok(toes(15).bottom < toes(6).bottom-10)
  assert.ok(toes(44).count < toes(20).count)
})
