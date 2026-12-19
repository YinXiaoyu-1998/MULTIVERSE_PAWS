import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const ink = '#120b28',
  night = '#291533',
  plum = '#492148',
  grape = '#683e81'
const dusk = '#564768',
  smoke = '#897595',
  ash = '#c6aec4',
  pearl = '#ffe1cd',
  white = '#ffffe4'
const garnet = '#711437',
  ruby = '#bd163b',
  red = '#f32b42',
  coral = '#ff6d5a',
  amber = '#ffc075'
const lilac = '#ca85fe',
  arc = '#ffccff',
  violet = '#8236ce'
const round = Math.round

function pose(action: string, frame: number) {
  const i = action === 'idle' ? frame : 0
  const t = action === 'signature' ? frame / 2 : 0
  const breath = round(track(i, [0, 0], [13, -2], [19, -2], [33, 1], [47, 0]))
  const chin = track(t, [0, 0], [6, -0.28], [15, 1], [22, 0.93], [30, 0.26], [36, 0])
  const twitch = track(i, [0, 0], [11, 0], [13, -0.17], [17, 0.04], [22, 0])
  const look = round(track(t, [0, 0], [3, 3], [9, 3], [15, 1], [23, 1], [30, 0]) + track(i, [0, 0], [22, 0], [24, -3], [29, -3], [34, 0]))
  const up = round(track(t, [0, 0], [8, 2], [16, -2], [21, -2], [30, 0]))
  const close = i === 32 || i === 33 || (t >= 4.5 && t <= 5.5)
  const lift = track(t, [0, 0], [5, -0.16], [13, 1], [19, 0.96], [24, 0.68], [32, -0.08], [37, 0])
  const flux = track(t, [0, 0], [8, 0], [17, 1], [22, 0.92], [26, 0.68], [34, 0])
  const drift = track(i, [0, 0], [17, 3], [41, -1], [47, 0]) + track(t, [0, 0], [12, 0], [21, 10], [29, -3], [38, 0])
  const turn = track(t,[0,0],[6,-0.3],[12,0.85],[16,1],[21,0.7],[28,-0.2],[36,0])
  const sweep = track(t,[0,0],[6,-5],[14,5],[20,-2],[26,3],[35,0])
  return { t, breath, chin, twitch, look, up, close, lift, flux, drift, turn, sweep }
}

type State = ReturnType<typeof pose>
type Pen = ReturnType<typeof posePen>

function silverLion(q: Pen, s: State, armored: boolean) {
  const { poly, line, oval, box, layer } = q
  const head = joint(65, 88, -0.105 * s.chin, -4 * s.chin, s.breath - 3 * s.chin)
  layer(head)
  // The far pinna peeks above the crown. Its inner ridge disappears behind the temple.
  poly(ink, 72, 39, 90, 25, 98, 13, 102, 9, 103, 30, 105, 54, 99, 65)
  poly(smoke, 79, 39, 97, 17, 100, 15, 101, 37, 101, 54)
  poly(plum, 85, 39, 99, 19, 101, 49)
  line(amber, 89, 29, 100, 14, 101, 32)
  line(coral, 101, 32, 103, 48)
  // Base of the ruff trails the lifted chin.
  const wind = round(s.drift)
  poly(
    ink,
    26,
    61,
    18,
    76,
    9 - wind,
    82,
    18,
    82,
    12 - wind,
    94,
    19,
    92,
    5 - wind,
    109,
    21,
    106,
    10 - wind,
    118,
    37,
    115,
    31,
    125,
    51,
    121,
    66,
    131,
    82,
    117,
    97,
    103,
    105,
    96,
    110,
    81,
    104,
    55,
    85,
    34,
    58,
    31,
  )
  poly(dusk, 25, 70, 14, 80, 24, 77, 15, 91, 28, 86, 11 - wind, 106, 31, 99, 18 - wind, 116, 47, 109, 39, 121, 56, 117, 68, 126, 85, 109, 62, 79)
  poly(smoke, 27, 73, 21, 84, 32, 78, 18 - wind, 101, 39, 89, 27 - wind, 110, 51, 97, 44, 112, 62, 106, 74, 113, 56, 83)
  poly(ash, 28, 79, 38, 70, 61, 88, 73, 111, 54, 99, 47, 104, 50, 95, 30, 104, 41, 88, 23, 95)
  line(lilac, 28, 87, 18, 96, 12 - wind, 105, 24, 100)
  line(arc, 28, 97, 19 - wind, 111, 29, 107)
  line(grape, 30, 111, 47, 104, 40, 115)
  // A long wedge from the ear bases to the jaw, not a circular mask opening.
  poly(ink, 24, 65, 25, 47, 42, 31, 62, 25, 79, 28, 95, 36, 104, 52, 108, 66, 106, 75, 111, 84, 106, 92, 96, 100, 90, 108, 80, 112, 67, 108, 51, 104, 30, 89)
  poly(smoke, 26, 70, 31, 44, 55, 28, 83, 31, 99, 44, 106, 65, 102, 74, 108, 83, 103, 92, 88, 105, 70, 106, 48, 95, 36, 92, 39, 88, 24, 90, 31, 82, 20, 83)
  poly(ash, 32, 61, 42, 38, 62, 31, 80, 32, 97, 45, 104, 64, 103, 77, 108, 85, 98, 94, 88, 103, 71, 101, 61, 96, 49, 96, 53, 92, 35, 91, 43, 85, 28, 85, 37, 79, 27, 78)
  poly(pearl, 43, 43, 61, 34, 72, 32, 86, 38, 95, 52, 98, 64, 101, 79, 105, 86, 99, 94, 89, 103, 73, 99, 61, 91, 41, 83, 58, 84, 49, 77)
  poly(white, 74, 43, 82, 42, 88, 55, 91, 68, 97, 78, 96, 89, 81, 89, 83, 70, 77, 64, 80, 58)
  poly(dusk, 36, 72, 45, 80, 55, 85, 39, 80, 31, 81, 36, 78, 27, 75)
  poly(smoke, 40, 75, 49, 77, 67, 82, 53, 81, 57, 84, 42, 79)
  poly(smoke, 32, 60, 58, 42, 78, 57, 66, 55, 74, 62, 58, 57)
  poly(dusk, 45, 54, 46, 47, 56, 39, 65, 52, 57, 48, 62, 54)
  poly(smoke, 62, 35, 69, 32, 76, 34, 75, 45, 72, 54, 69, 42, 65, 47)
  poly(dusk, 34, 62, 43, 55, 55, 54, 68, 59, 76, 64, 60, 61, 48, 65)
  // The far eye is foreshortened, but its iris stays clear of the bridge.
  poly(dusk, 87, 59, 96, 48, 102, 48, 105, 57, 104, 68, 98, 74, 91, 71)
  poly(smoke, 90, 66, 102, 55, 105, 65, 102, 74, 95, 77)
  if (!s.close) {
    poly(ink, 88, 64, 95, 57, 105, 53, 105, 64, 101, 72, 96, 73, 91, 70)
    poly(white, 90, 65, 97, 59, 103, 57, 102, 66, 99, 70, 94, 70)
    const far = 97 + round(s.look * 0.55)
    oval('#104358', far, 64 + s.up, 5, 7)
    oval('#00a38b', far, 65 + s.up, 4, 5)
    oval(ink, far + 1, 63 + s.up, 2, 5)
    box(white, far - 2, 62 + s.up, 3, 2)
    line('#73ffcc', far - 2, 68 + s.up, far, 69 + s.up, far + 2, 68 + s.up)
    poly(ink, 88, 61, 96, 54, 106, 51, 105, 56, 97, 59, 89, 66)
    poly(ink, 92, 68, 96, 71, 100, 70, 104, 64, 103, 69, 100, 73, 95, 73)
    line(ash, 94, 73, 99, 74, 102, 72)
    line(ink, 105, 59, 105, 65, 103, 69)
    box(white, far - 2, 63 + s.up, 2, 2)
  } else {
    poly(ink, 90, 64, 97, 67, 104, 61, 101, 68, 96, 70)
  }
  line(white, 89, 56, 97, 49, 101, 49)
  line(dusk, 74, 61, 80, 64, 81, 66)
  line(smoke, 75, 61, 78, 61, 80, 63)
  // The heavy upper lid cuts through the top of the green iris.
  poly('#ae849f', 38, 61, 54, 56, 69, 60, 80, 67, 75, 78, 61, 81, 46, 74)
  poly(pearl, 49, 72, 77, 70, 72, 79, 60, 81)
  if (!s.close) {
    poly(ink, 35, 54, 48, 57, 61, 56, 73, 61, 79, 68, 74, 75, 65, 78, 54, 77, 46, 72, 41, 63)
    poly('#ffdfae', 44, 60, 60, 59, 73, 64, 76, 68, 70, 74, 59, 75, 50, 71)
    const x = 60 + s.look,
      y = 67 + s.up
    oval('#123448', x, y, 10, 10)
    oval('#006571', x, y + 1, 9, 8)
    oval('#0dc999', x + 1, y + 3, 8, 6)
    poly('#86ffd2', x - 6, y + 4, x - 2, y + 6, x + 5, y + 3, x + 7, y + 2, x + 5, y + 7, x, y + 8, x - 5, y + 7)
    oval(ink, x + 1, y - 1, 4, 8)
    box(white, x - 5, y - 4, 5, 3)
    box(white, x - 4, y - 5, 3, 5)
    box('#c3fff2', x + 6, y + 2, 2, 2)
    poly(dusk, 39, 53, 48, 52, 61, 52, 73, 58, 80, 67, 66, 60, 53, 59)
    poly(ink, 34, 54, 47, 55, 58, 55, 71, 60, 79, 66, 79, 69, 68, 63, 57, 60, 45, 61, 48, 68, 43, 65)
    poly(ink, 45, 68, 54, 74, 63, 76, 72, 73, 77, 69, 74, 75, 65, 79, 54, 78, 48, 74)
    line(pearl, 49, 74, 56, 78, 66, 79, 72, 77)
  } else {
    poly(ink, 37, 62, 49, 67, 60, 70, 75, 68, 78, 66, 73, 71, 59, 74, 47, 70)
  }
  poly(white, 40, 51, 52, 47, 62, 48, 77, 60, 65, 54, 51, 51)
  line(dusk, 31, 65, 42, 67, 47, 72)
  line('#ffab99', 85, 57, 84, 66, 88, 75)
  // Two whisker pads in perspective. The philtrum meets the dark upper lip.
  poly(smoke, 62, 91, 79, 89, 101, 88, 99, 98, 89, 107, 80, 109, 68, 105)
  poly(pearl, 65, 92, 83, 89, 101, 90, 98, 97, 88, 105, 79, 106, 71, 102)
  poly(white, 75, 96, 89, 94, 96, 96, 88, 102, 82, 103, 74, 100)
  poly('#efa197', 93, 80, 100, 76, 106, 78, 109, 85, 106, 91, 100, 95, 92, 93)
  poly(white, 94, 82, 100, 78, 104, 79, 107, 84, 104, 90, 99, 93, 94, 91)
  poly('#f0b199', 55, 85, 70, 83, 81, 76, 90, 78, 93, 88, 91, 94, 83, 98, 72, 98, 59, 93, 65, 92)
  poly(pearl, 54, 85, 71, 82, 80, 77, 91, 81, 92, 91, 83, 96, 72, 95, 60, 90, 65, 90)
  poly(white, 64, 86, 75, 82, 82, 78, 89, 80, 92, 89, 83, 94, 73, 93, 67, 90, 73, 90)
  poly(night, 82, 82, 85, 79, 96, 79, 100, 81, 97, 85, 92, 89, 88, 88)
  poly('#bd6473', 84, 82, 87, 80, 96, 80, 98, 82, 93, 84, 90, 86)
  line('#ffc7a4', 86, 81, 91, 81, 94, 82)
  box(white, 86, 81, 3)
  line(night, 92, 87, 93, 92, 88, 95, 80, 95, 75, 94, 70, 95)
  line(night, 93, 92, 98, 94, 101, 93, 104, 93)
  line(ink, 72, 95, 77, 94, 86, 95)
  line(ash, 78, 99, 87, 99, 90, 98)
  for (const [x, y] of [
    [73, 86],
    [78, 84],
    [81, 88],
    [76, 90],
    [101, 85],
    [103, 87],
  ])
    box('#ac7780', x, y, 2)
  line(ash, 74, 88, 54, 86, 38, 88)
  line(white, 72, 91, 49, 93, 31, 100)
  line(ash, 69, 92, 56, 94, 45, 98)
  line(ash, 72, 94, 61, 97, 49, 104)
  line(white, 102, 87, 115, 84)
  line(pearl, 101, 90, 114, 92)
  line(amber, 104, 71, 107, 79, 110, 84, 105, 92)
  line(white, 103, 74, 108, 81)
  if (s.flux > 0.16) {
    const light = s.flux > 0.65 ? '#ffe9f8' : '#ffc0ce'
    line(light,108,82,108,87,101,95,95,98)
    line('#e778c3',94,100,90,105,81,108)
    box(light,98,76,3)
  }
  if (armored) crown(q)
  // The near ear rotates inside a cutout in the helmet.
  const root = head(33, 49)
  const ear = joint(33, 49, s.twitch + 0.06 * s.chin, root[0] - 33, root[1] - 49)
  layer((x,y) => {
    const tip = Math.max(0, (48-y)/40)
    return ear(x+tip*7, y+tip*11)
  })
  poly(ink, 17, 63, 12, 47, 10, 21, 9, 11, 22, 21, 42, 31, 49, 44, 32, 60)
  poly(smoke, 18, 57, 13, 44, 11, 16, 22, 25, 36, 31, 45, 42, 34, 51)
  poly(ash, 14, 41, 12, 17, 18, 23, 31, 30, 40, 40, 31, 35, 21, 35)
  poly(plum, 19, 52, 16, 25, 26, 32, 39, 39, 28, 57)
  poly('#da6082', 19, 32, 29, 38, 22, 39, 25, 49)
  poly(pearl, 28, 53, 19, 47, 23, 47, 19, 39, 32, 46, 29, 40, 39, 44, 37, 48)
  line(arc, 13, 24, 11, 15, 18, 21, 37, 31)
  line(violet, 12, 31, 14, 49, 19, 59)
  line(ash, 12, 20, 8, 9)
  line(pearl, 14, 18, 13, 8)
}

function crown(q: Pen) {
  const { poly, line, box } = q
  poly(
    ink,
    16,
    79,
    19,
    49,
    29,
    32,
    43,
    20,
    59,
    14,
    75,
    13,
    89,
    17,
    100,
    25,
    107,
    36,
    111,
    53,
    107,
    69,
    101,
    49,
    97,
    44,
    85,
    56,
    80,
    59,
    66,
    48,
    54,
    45,
    41,
    47,
    37,
    55,
    36,
    73,
    40,
    84,
    23,
    99,
  )
  poly(garnet, 18, 77, 21, 49, 34, 29, 52, 19, 73, 15, 88, 19, 98, 26, 106, 40, 108, 56, 101, 44, 96, 41, 81, 56, 64, 46, 53, 43, 40, 45, 34, 53, 34, 74, 38, 83, 23, 95)
  poly(ruby, 22, 75, 28, 43, 43, 24, 65, 16, 82, 18, 95, 25, 103, 36, 94, 32, 82, 47, 65, 39, 45, 39, 30, 52, 28, 76, 34, 83, 23, 90)
  poly(red, 32, 38, 47, 24, 64, 18, 82, 19, 93, 25, 98, 31, 88, 28, 79, 40, 61, 34, 47, 36)
  poly(coral, 42, 30, 51, 23, 63, 19, 79, 18, 86, 21, 68, 21, 54, 26, 63, 25, 52, 31)
  line(amber, 46, 24, 59, 18, 73, 16, 84, 18, 93, 22)
  line(white, 60, 17, 71, 16, 78, 17)
  poly(plum, 60, 29, 72, 33, 82, 19, 88, 31, 96, 25, 92, 37, 81, 54, 71, 44)
  poly(ink, 65, 31, 76, 38, 82, 25, 86, 36, 92, 31, 82, 48)
  poly(lilac, 70, 36, 77, 42, 82, 31, 85, 40, 81, 47)
  line(arc, 66, 31, 75, 37, 82, 24, 86, 35)
  line(coral, 36, 72, 36, 51, 42, 45, 53, 43, 65, 46, 80, 57)
  line(amber, 87, 51, 96, 42, 103, 46, 108, 58)
  line('#ff4676', 20, 57, 18, 77, 23, 93, 35, 83)
  line(lilac, 17, 68, 17, 78, 22, 94)
  box(white, 52, 24, 5)
  poly('#ff514a', 27, 60, 30, 45, 38, 35, 44, 32, 33, 47)
  line('#f691ad', 24, 55, 27, 43, 35, 34)
  line(red, 22, 64, 24, 79, 29, 82)
  line('#883063', 48, 41, 59, 39, 75, 47)
}

export function drawMagnetoFace(p: PortraitPixels, action: string, frame: number) {
  silverLion(posePen(p), pose(action, frame), false)
}

export function drawMagnetoCharacter(p: PortraitPixels, action: string, frame: number) {
  const q = posePen(p)
  const { poly, oval, box, line, layer } = q
  const s = pose(action, frame)
  const wind = round(s.drift)
  // Back folds of velvet. The near side hangs over the pauldron.
  layer(joint(72, 137, -0.035 * s.lift, 0, s.breath))
  poly(ink, -8, 159, -4, 92 - wind, 19, 103, 46, 96, 84, 96, 118, 114, 146, 146, 149, 170, -4, 167)
  poly('#371947', -6, 94 - wind, 24, 109, 53, 103, 90, 102, 120, 118, 139, 163, -8, 168)
  poly(grape, 84, 103, 94, 105, 119, 122, 128, 141, 116, 129, 92, 120)
  poly(garnet, 65, 129, 111, 121, 125, 167, 52, 168)
  poly(ruby, 68, 138, 97, 128, 111, 139, 94, 136, 83, 142, 70, 154)
  line(red, 74, 144, 87, 135, 97, 132)
  for (const x of [24, 31, 42]) line(violet, x, 114, x - 21, 142, x - 25, 156)
  silverLion(q, s, true)
  layer(joint(58, 129, 0.07 * s.chin, -s.chin * 2, s.breath - s.lift))
  poly(ink, -8, 91 - wind, 14, 99 - wind, 24, 110, 49, 120, 82, 119, 99, 114, 109, 110, 103, 127, 83, 139, 62, 167, -6, 172)
  poly('#2a1646', -1, 99 - wind, 19, 107, 47, 122, 75, 123, 105, 114, 98, 126, 76, 139, 61, 163, -5, 167)
  poly('#482064', -1, 107 - wind, 18, 117, 41, 126, 72, 129, 52, 135, 19, 130, 4, 124, 18, 136, -4, 126)
  poly('#6b3082', -1, 100 - wind, 9, 101 - wind, 28, 114, 55, 123, 61, 127, 32, 122, 13, 115)
  poly(grape, 82, 121, 104, 113, 97, 123, 77, 133, 86, 125)
  line(lilac, 0, 96 - wind, 16, 105 - wind, 30, 114, 50, 121)
  line('#ee79bd', 38, 118, 63, 123, 80, 121, 102, 113)
  line('#9945a3', 3, 125, 23, 131, 33, 134, 23, 140, 9, 161)
  line(violet, 23, 157, 32, 142, 48, 137, 56, 136)
  poly(ink, 20, 148, 32, 134, 49, 130, 83, 134, 72, 151, 36, 163, 15, 163)
  poly(grape, 24, 148, 36, 135, 50, 132, 82, 135, 68, 139, 43, 136, 35, 141)
  poly('#552165', 2, 142, 21, 137, 10, 145, 5, 154, 0, 155)
  line('#c7578c', 1, 133, 12, 135, 25, 134)
  line('#994c86', 8, 136, 14, 136)
  line(ink, 81, 135, 97, 121, 102, 120)
  // The top fold opens before the heavy velvet drops back onto the clasp.
  const fold = round(track(s.t, [0, 0], [14, 0], [22, 5], [31, -2], [38, 0]) + .65 * wind)
  poly('#9e4fbc', 0, 102 - fold, 16, 109 - fold, 37, 122, 21, 116, 11, 110 - fold)
  line('#ec8ad7', 0, 102 - fold, 14, 108 - fold, 21, 114 - fold)
  line(grape, 4, 112 - fold, 15, 122 - fold, 35, 129)
  // The segmented metal clasp travels with the mantle.
  for (const [x, y, r] of [
    [75, 137, 5],
    [59, 138, 7],
    [39, 145, 10],
    [15, 157, 12],
  ]) {
    oval(ink, x, y, r + 2, r + 2)
    oval('#a866bc', x, y, r, r)
    oval('#482458', x - 1, y + 1, r - 1, r - 1)
    poly(lilac, x - r, y, x - 3, y - r, x + 3, y - r + 1, x + r, y - 1, x + 2, y - 3, x - 4, y + 1)
    line(arc, x - r + 2, y - 3, x - 2, y - r, x + 2, y - r + 1)
    box(white, x - 4, y - r + 2, 3, 2)
    line('#fa4277', x, y + r - 1, x + 4, y + r - 3)
  }
  // A cupped paw turns up and unfurls as the steel clears the pads.
  const {t,lift,turn,flux}=s
  const x = 108 + round(7*lift+s.sweep)
  const y = 139 - round(19*lift) + s.breath
  const wrist=joint(0,0,0.16-0.38*turn,x,y)
  const [wx,wy]=wrist(0,15)
  const elbow=round(track(t,[0,85],[5,84],[17,108],[29,92],[38,85]))
  layer()
  poly(ink,elbow-15,175,wx-15,wy-5,wx+13,wy-6,elbow+29,176)
  poly('#371947',elbow-10,169,wx-12,wy-4,wx+9,wy-4,elbow+21,172)
  poly(grape,elbow-5,170,wx-9,wy-4,wx+1,wy,elbow+1,167)
  line(lilac,wx+9,wy,elbow+19,170)
  layer(wrist)
  poly(ink,-18,-8,-12,-15,0,-12,13,-18,22,-12,18,1,10,15,-7,18,-18,9)
  poly('#452058',-16,-7,-11,-12,0,-10,13,-15,19,-11,16,0,9,12,-7,15,-15,7)
  poly(grape,-12,-8,2,-9,18,-12,14,-2,6,4,-8,6)
  poly(flux>0.35?'#f995fe':'#b773c0',-10,-7,-3,-9,11,-8,7,-4,1,-5,-6,0)
  // Fingers unroll one by one. The outer pads curl back towards the thumb.
  for (const [n,a,b,reach] of [[0,13,-5,12],[1,5,-9,15],[2,-5,-9,12],[3,-13,-7,8]]) {
    const open=track(t,[0,0],[5+n*0.5,-0.12],[11+n,1],[16+n,0.92],[21+n,0.64],[28+n,0],[38,0])
    const curl=track(t,[0,0],[14,0],[19+n/2,1],[26,0],[38,0])
    const kx=a+(a*0.10+1)*open, ky=b-5-6*open
    const tipX=kx+3-3*open-3*curl
    const tipY=ky-2-open*(reach-7)+3*curl
    poly(ink,a-5,b+4,kx-5,ky,tipX-4,tipY-4,tipX+2,tipY-7,tipX+5,tipY-4,kx+5,ky+2,a+4,b+5)
    poly(grape,a-3,b+3,kx-3,ky,tipX-3,tipY-3,tipX+2,tipY-5,tipX+4,tipY-3,kx+3,ky+2,a+2,b+3)
    poly('#b168b3',kx-3,ky,tipX-3,tipY-3,tipX+1,tipY-5,tipX+3,tipY-2,kx+1,ky+1)
    line(flux>0.45?white:arc,tipX-3,tipY-3,tipX,tipY-5,tipX+2,tipY-5)
    line('#e3a6cf',tipX-2,tipY-3,tipX+1,tipY-4)
    line(plum,kx-2,ky+1,kx+2,ky+3)
    line(lilac,a-3,b,a-1,b-1)
  }
  const thumb=round(turn*4)
  poly(ink,-20,2,-19,-8,-10,-12,-5+thumb,-10,-3+thumb,-5,-5+thumb,0,-9,3,-12,10,-18,8)
  poly(grape,-18,2,-17,-6,-10,-10,-6+thumb,-9,-5+thumb,-5,-7+thumb,-2,-11,1,-14,7)
  poly('#bb71c8',-16,-4,-10,-9,-5+thumb,-8,-7+thumb,-5,-12,-3,-16,2)
  line(flux>0.4?white:arc,-17,-5,-10,-10,-6+thumb,-9)
  line(lilac,-10,8,-1,9,10,5,16,-1)
  line('#612a75',-5,3,2,3,7,0)
  poly(ink,-16,12,-4,14,10,10,15,6,15,14,8,19,-5,22,-15,20)
  poly(grape,-14,14,-5,16,6,13,13,9,13,13,5,17,-6,20,-13,18)
  line(lilac,-12,15,-5,16,5,14,13,9)
  line('#ee79bd',3,18,10,15,12,13)
  if(flux>0.12){
    line(arc,2,-1,9,-5,13,-4)
    line('#ed70ef',-5,5,1,6,10,3)
  }

}

export function drawMagneto(p: PortraitPixels, action: string, frame: number) {
  const { box, line, poly, oval } = p
  const { flux, t } = pose(action, frame)
  // Glowing foundry windows, broken by the struts of an overhead gantry.
  box('#32102e', 0, 0, 144, 160)
  for (const [i, color] of ['#641130', '#ac1c37', '#ef3535', '#ff7246', '#ffb24e', '#ffdf78'].entries()) {
    box(color, 0, 9 + i * 13, 144, 160)
  }
  for (const x of [-3, 18, 92, 117, 139]) {
    box('#6f1a36', x, 0, 6, 132)
    box('#320f2d', x, 1, 4, 124)
    box('#ff7a4c', x + 6, 21, 1, 50)
  }
  for (const y of [34, 90, 96]) {
    box('#3e132f', 0, y, 144, 4)
    box('#ff9066', 0, y + 4, 144)
  }
  const rise = round(frame * 112 / (action === 'idle' ? 47 : 77))
  for (let n = 0; n < 26; n++) {
    const x = (11 + 57 * n) % 144,
      y = (74 + 13 * n) % 112
    const v = (y + 112 - rise) % 112
    box(n % 3 ? amber : white, x, v - 3, 1, (n % 3) + 1)
  }
  for (const [x, y, dir] of [
    [5, 53, -1],
    [140, 39, 1],
    [132, 9, -1],
  ]) {
    const d = round(flux * 28)
    const a = x + dir * (6 - round(10 * flux)),
      b = y - d
    poly(ink, a - 10, b, a + 14, b - 9, a + 17, b - 4, a + 7, b + 1, a + 13, b + 8, a - 12, b + 20)
    line(coral, a - 8, b, a + 14, b - 9, a + 17, b - 4)
    line(grape, a - 6, b + 10, a + 6, b + 6)
    oval(plum, a + 2, b + 1, 4)
    oval(ink, a + 2, b + 1, 3)
  }
  spill(p, 0xff6833, 32, 57, 52, 75, .4)
  spill(p, 0xbb24ff, 126, 75, 60, 64, flux * .43)
  drawMagnetoCharacter(p, action, frame)
  spill(p, 0xad49ff, 126, 105 - flux * 30, 24, 46, flux * .43)
  // Separate rising paths and a short, decaying orbit after the hand stops.
  const q=posePen(p)
  const phase=track(t,[0,0],[8,0],[28,Math.PI*2],[37,Math.PI*2.25])
  for (const [dx,dy,d,delay] of [[0,-4,1,0],[11,11,-1,1.25],[-7,13,1,2]]) {
    const h=track(t-delay,[0,0],[7,0],[15,1],[17,0.92],[22,0.96],[26,0.69],[34,-0.03],[36,0])
    const x=124+dx+round(h*(d+4*Math.sin(phase+d+delay)))
    const y=102+dy-round(h*(dy<0 ? 59 : 49)+flux*3*Math.cos(phase+delay*2))
    spill(p, 0xb823ff, x, y, 18, 18, flux * .33)
    q.layer(joint(0,0,d*(0.5-h*1.8)+flux*Math.sin(phase+delay),x,y))
    if (dy > 0) {
      q.poly(ink, -6, -3, 3, -6, 4, -2, 9, -1, 2, 6, -5, 6)
      q.poly(dusk, -5, -2, 2, -5, 3, -1, 7, 0, 1, 3, -4, 2)
      q.line(amber, -5, -2, 2, -5, 3, -2)
      q.line(flux > 0.35 ? arc : red, -4, 4, 1, 4, 6, 1)
      if (flux > 0.2) q.line(violet, 8, 2, 5, 7, -3, 9)
      continue
    }
    q.poly(ink, -7, -7, 5, -7, 10, -2, 9, 4, 4, 8, -6, 8, -10, 3, -10, -3)
    q.poly('#67405b', -6, -6, 5, -6, 9, -2, 8, 3, 4, 5, -6, 5, -9, 2, -9, -2)
    q.poly('#b76b80', -8, -3, -5, -6, 5, -6, 8, -3, 2, -2, -3, 3, -7, 2)
    q.oval(ink, 0, 0, 4, 3)
    q.line('#f74f57', -8, 1, -4, 4, 3, 4, 8, 1)
    q.line('#fd9687', -3, 1, 0, 2, 3, 1)
    q.line(amber, -6, -5, 4, -6, 7, -4)
    q.line(flux > 0.35 ? arc : coral, -5, 6, 4, 6, 8, 2)
    if (flux > 0.2) {
      q.line('#ffbbe3', -7, 9, 0, 10, 10, 6)
      q.line(violet, -9, -7, -13, -1, -12, 3)
      q.box(white, 7, 4, 2, 2)
    }
  }
  if (flux > 0.12) {
    // Broken ellipses sit between the front fragments and the glove.
    const cy=round(102-27*flux)
    for(const [i,r] of [[0,10],[1,14]]) {
      for(let n=0;n<2;n++) {
        const polar=(u:number) => [round(123+r*Math.cos(u)),round(cy+5*Math.sin(u)-5*Math.cos(u)+i*4)]
        const a=phase*(i?-1:1)+Math.PI*n
        const points=Array.from({length:10},(_,j)=>polar(a+j*0.16*flux)).flat()
        line(i?'#923cdd':'#f574f8',...points)
        line(i?lilac:arc,...points.slice(-6))
      }
    }
    if (flux>0.66) {
      const px=round(121+9*Math.cos(phase)),py=round(cy+6+3*Math.sin(phase))
      box(arc,px-3,py,7)
      box(white,px,py-3,1,7)
    }
  }
}
