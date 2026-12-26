import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bizarreStudies } from '../src/art/bizarre'
import { portraitPixels } from '../src/art/portraitPixels'

const [jonathan,joseph,jotaro,dio,kakyoin,iggy,josuke,rohan,kira,giorno,bruno,jolyne] = bizarreStudies
type Study = typeof bizarreStudies[number]

// Read the rendered landmark, including occlusion, rather than repeating the
// painter's joint calculations in the test.
function area(card: Study, frame: number, x: number, y: number, w: number, h: number) {
  const p = portraitPixels()
  card.actor(p,'signature',frame)
  const colors: number[] = []
  for(let row=y; row<y+h; row++) {
    for(let col=x; col<x+w; col++) {
      const i=(row*p.width+col)*4
      colors.push(p.data[i+3] ? p.data[i]*65536+p.data[i+1]*256+p.data[i+2] : 0)
    }
  }
  return colors
}

test('Jonathan drives the glowing fist forward while Joseph closes only the far eye',()=>{
  const glint = (f: number) => area(jonathan,f,76,100,8,9).filter(c=>c===0xfffde9).length
  assert.equal(glint(13),0)
  assert.ok(glint(28)>10)
  const green = (f: number, x: number) => area(joseph,f,x,48,27,26).filter(c=>(c>>8&255)>(c>>16)+35).length
  assert.ok(green(0,86)>25 && green(32,86)>25)
  assert.equal(green(19,86),0)
  assert.ok(green(19,58)>25)
})

test('Jotaro presses the visor before release and DIO breaks into a second laugh',()=>{
  const brim = (f: number) => area(jotaro,f,18,48,25,26)
  assert.notDeepEqual(brim(19),brim(34))
  assert.deepEqual(brim(34),brim(43))
  assert.notDeepEqual(brim(43),brim(50))
  const tongue = (f: number) => area(dio,f,47,77,50,43).filter(c=>(c>>16)>120 && (c>>8&255)<104 && (c&255)>70).length
  assert.ok(tongue(24)>tongue(30) && tongue(30)<tongue(40))
})

test('the cherry rolls twice on the tongue and Iggy spreads his feet after crouching',()=>{
  const cherryEdge = (f: number) => Math.max(...area(kakyoin,f,85,80,49,50)
    .flatMap((c,i)=>c===0xf64369 ? [85+i%49] : []))
  assert.ok(cherryEdge(28)<104 && cherryEdge(35)>112)
  assert.ok(cherryEdge(42)<104 && cherryEdge(49)>112)
  const paw = (f: number) => area(iggy,f,0,120,16,21).filter(Boolean).length
  assert.equal(paw(17),0)
  assert.ok(paw(24)>60 && paw(28)>60)
  assert.equal(paw(61),0)
})

test('Josuke holds the repaired brooch and Rohan inks each point touched by the nib',()=>{
  const brooch = (f: number) => area(josuke,f,23,94,63,38)
  assert.notDeepEqual(brooch(16),brooch(39))
  assert.deepEqual(brooch(39),brooch(44))
  for(const [frame,x,y] of [[16,65,140],[25,71,128],[30,78,135],[33,83,134],[39,87,124],[46,93,134]]){
    assert.equal(area(rohan,frame,x,y,1,1)[0],0xffe465,'gold tip at '+frame)
    assert.equal(area(rohan,55,x,y,1,1)[0],0x100d25,'ink at '+frame)
  }
})

test('Kira glances before lifting his paw and Giorno waits for the stem before blooming',()=>{
  const tie = (f: number) => area(kira,f,63,115,19,23)
  assert.notDeepEqual(area(kira,0,31,51,28,24),area(kira,6,31,51,28,24))
  assert.deepEqual(tie(0),tie(6))
  assert.notDeepEqual(tie(21),tie(32))
  assert.deepEqual(tie(32),tie(41))
  const flower = (f: number) => area(giorno,f,93,61,27,52).filter(c=>(c&255)>170 && (c>>8&255)>175).length
  assert.ok(flower(38)<100 && flower(50)>500)
  assert.equal(flower(50),flower(59))
})

test('Bruno returns the slider to the left and Jolyne holds the tension across both paws',()=>{
  const ring = (f: number) => area(bruno,f,105,97,8,13).filter(c=>(c>>16)>210 && (c>>8&255)>136 && (c&255)<119).length
  assert.ok(ring(12)<10 && ring(35)>40 && ring(44)>40 && ring(64)<10)
  const thread = (f: number) => area(jolyne,f,65,105,11,24).filter(c=>(c>>8&255)>(c>>16)+35).length
  assert.ok(thread(12)<30 && thread(31)>180 && thread(34)>180)
})

const hits = (colors: number[], rgb: number) => colors.filter(c => c === rgb).length

test('the warm reflection reaches Jonathan’s cuff, while Joseph points well beyond the cheek',()=>{
  const cuff = (f: number) => hits(area(jonathan,f,77,118,39,31),0xfffde9)
  assert.ok(cuff(13)<15 && cuff(28)>50 && cuff(40)>50 && cuff(52)<15)
  const finger = (f: number) => hits(area(joseph,f,103,83,30,31),0xec7745)
  assert.ok(!finger(12) && finger(17)>100 && finger(24)>75 && !finger(41))
})

test('the visor shades the bridge while the links and DIO’s ear tufts keep moving',()=>{
  const bridge = (f: number) => hits(area(jotaro,f,46,75,23,13),0x100d25)
  assert.ok(bridge(19)<70 && bridge(38)>120 && bridge(63)<80)
  const chain = (f: number) => area(jotaro,f,80,115,50,42)
  assert.ok(hits(chain(38),0xffad22)>200)
  assert.notDeepEqual(chain(38),chain(43))
  const ear = (f: number) => area(dio,f,90,0,47,36)
  assert.notDeepEqual(ear(41),ear(47))
  assert.deepEqual(area(dio,41,62,79,23,16),area(dio,47,62,79,23,16))
})

test('the stem sways above the cherry, and Iggy folds his ears before the sand rises',()=>{
  const stem = (f: number) => hits(area(kakyoin,f,111,63,29,22),0xd1714c)
  assert.ok(stem(28)<stem(35) && stem(35)>stem(42) && stem(42)<stem(49))
  const ear = (f: number) => area(iggy,f,1,7,41,36).filter(Boolean).length
  assert.ok(ear(8)>550 && ear(17)<300 && ear(24)>320)
})

test('Josuke’s spark dims to a seam, and Rohan lifts the nib before turning the page',()=>{
  const seam = (f: number) => hits(area(josuke,f,26,99,34,26),0xfffde9)
  assert.ok(seam(32)>seam(39) && seam(39)>60 && seam(61)<10)
  const lifted = (f: number) => hits(area(rohan,f,91,96,26,27),0xffe465)
  assert.ok(!lifted(46) && lifted(55)>8)
  assert.notEqual(area(rohan,71,87,124,1,1)[0],0x100d25)
})

test('Kira’s paw covers the knot through the hold and Giorno’s petals open in stages',()=>{
  const paw = (f: number) => hits(area(kira,f,54,102,37,32),0x9f9bc6)
  assert.ok(!paw(6) && paw(21)>150 && paw(41)>150 && !paw(65))
  const petals = (f: number) => hits(area(giorno,f,95,64,24,32),0xfffde9)
  assert.ok(petals(38)<20 && petals(46)>40 && petals(56)>120 && petals(68)<20)
})

test('cool light fills the open zipper and reaches Jolyne’s near wrist on the snap',()=>{
  const gap = (f: number) => area(bruno,f,20,126,31,22).filter(c=>(c&255)>(c>>16)+43).length
  assert.ok(gap(12)<50 && gap(35)>600 && gap(44)>600 && gap(64)<50)
  const wrist = (f: number) => area(jolyne,f,11,105,25,32)
    .filter(c=>(c>>16)>210 && (c>>8&255)>200 && (c&255)>190).length
  assert.ok(wrist(12)<25 && wrist(26)>55 && wrist(31)>55 && wrist(47)<35)
})
