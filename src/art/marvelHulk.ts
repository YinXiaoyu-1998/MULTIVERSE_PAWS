import type { PortraitPixels } from './portraitPixels'
import { joint, posePen, track } from './portraitPose'
import { spill } from './portraitLight'

const ink = '#100e23',
  tar = '#10212a',
  bottle = '#074039',
  pine = '#12603c',
  leaf = '#36a441'
const lime = '#8bd634',
  glow = '#dafe67',
  warm = '#fff6af',
  mint = '#89ffda',
  ice = '#dbfffa'
const depth = '#27224d',
  bruise = '#50325f',
  pulp = '#a1254c',
  tongue = '#fb525e'
const round = Math.round

function pose(action: string, frame: number) {
  const t = action === 'signature' ? frame / 2 : 0,
    i = action === 'idle' ? frame : 0
  const breath = round(track(i, [0, 0], [11, -3], [15, -3], [24, 0], [33, 1], [44, 0]))
  const tense = track(t, [0, 0], [4, -0.24], [10, 1], [12, 0.8], [15, -0.65], [17, -0.42], [20, -0.53], [28, 0.08], [33, 0])
  // The torso commits first, then the chin and ears settle into the blow.
  const lower = round(track(t, [0, 0], [4, 3], [10.5, -8], [13, -3], [16, 10], [18.5, 6], [21, 8], [29, -1], [33, 0]))
  const jaw = round(track(t, [0, 0], [6, 0], [9, 5], [13, 16], [15, 17], [17, 11], [19, 12], [25, 0]) + track(i, [0, 0], [13, 2], [26, 0]))
  const twitch = round(track(i, [0, 0], [17, 0], [19, 4], [22, 0]) + track(t, [0, 0], [12, -3], [16, 8], [20, -2], [24, 0]))
  const gaze = round(track(i, [0, 0], [25, 0], [27, -2], [34, -2], [38, 0]) + track(t, [0, 0], [3, 4], [10, 3], [14, 0]))
  const squint = i === 30 || i === 31 || (t >= 15.5 && t <= 16.5)
  // Lift on the outside, strike inwards. Accelerate into contact without easing to a stop mid-swing.
  const drop = Math.min(1, Math.max(0, (t-11)/4))
  const x = round(track(t, [0,110], [3,104], [8,119], [11,118], [15,101], [18,101], [23,111], [28,116], [33,110]))
  const y = round(track(t, [0,111], [3,118], [9.5,42], [11,40]) + 78*drop*drop
    + track(t, [0,0], [18,0], [24,-19], [28,-4], [33,-7]))
  const snort = track(i, [0, 0], [5, .4], [8, .2], [13, 1], [20, 0], [27, .54], [36, 0])
    + track(t, [0, 0], [5, 1], [11, .42], [16, 1], [21, .35], [28, 0])
  return { breath, tense, lower, jaw, twitch, gaze, squint, x, y, t, snort }
}
type State = ReturnType<typeof pose>

function corso(q: ReturnType<typeof posePen>, s: State) {
  const { layer, poly, line, box, oval } = q
  const { jaw, twitch, gaze } = s
  const head = joint(58, 82, -0.12 * s.tense, -8 * s.tense, s.lower + s.breath)
  layer(head)
  // Folded ears. The small lower flaps lag behind the brow on impact.
  poly(ink, 39, 35, 23, 28, 12, 29, 3, 40, 4, 55 + twitch, 13, 69 + twitch, 25, 68)
  poly(pine, 36, 36, 19, 29, 11, 33, 6, 42, 7, 53 + twitch, 14, 63 + twitch, 19, 50)
  poly(bottle, 21, 33, 13, 41, 10, 54 + twitch, 15, 63 + twitch, 26, 41)
  line(mint, 4, 48, 4, 40, 13, 29, 22, 29, 28, 32)
  poly(ink, 77, 33, 90, 25, 104, 27, 115, 38, 112, 57 + twitch, 103, 68 + twitch, 94, 63, 85, 45)
  poly(bottle, 83, 35, 95, 27, 103, 30, 113, 39, 109, 55 + twitch, 103, 63 + twitch, 98, 48)
  poly(pine, 88, 34, 98, 28, 110, 36, 106, 39, 102, 55 + twitch, 99, 41)
  poly(leaf, 90, 31, 99, 27, 109, 33, 99, 32, 97, 39)
  line(mint, 90, 28, 98, 26, 105, 28, 113, 36)
  line('#27d7d3', 114, 39, 112, 53 + twitch, 106, 62 + twitch)
  // Heavy stop, flat forehead, deep masseter and loose lower lip.
  poly(
    ink,
    15,
    59,
    19,
    39,
    30,
    27,
    45,
    22,
    70,
    21,
    90,
    29,
    99,
    47,
    98,
    60,
    104,
    72,
    99,
    91,
    87,
    102,
    76,
    106 + jaw,
    59,
    112 + jaw,
    38,
    109 + jaw,
    25,
    101 + jaw,
    15,
    88,
    12,
    73,
  )
  poly(bottle, 17, 63, 22, 37, 34, 28, 61, 24, 89, 30, 96, 45, 95, 63, 101, 72, 97, 89, 84, 101, 67, 106 + jaw, 46, 107 + jaw, 30, 101 + jaw, 17, 86, 14, 72)
  poly(pine, 18, 70, 22, 40, 32, 30, 51, 24, 70, 24, 88, 33, 91, 47, 87, 59, 95, 74, 85, 92, 70, 100, 33, 95)
  poly(leaf, 19, 62, 22, 42, 32, 31, 51, 26, 70, 26, 87, 35, 89, 49, 79, 64, 71, 72, 47, 76, 27, 70)
  poly(lime, 22, 50, 27, 38, 36, 30, 53, 27, 70, 28, 81, 36, 68, 37, 57, 45, 54, 54, 48, 48, 34, 44, 29, 49)
  poly(glow, 27, 40, 34, 32, 53, 28, 65, 30, 48, 32, 39, 38, 34, 37)
  poly(pine, 48, 28, 50, 37, 55, 41, 59, 37, 56, 46, 52, 49, 46, 40)
  line(leaf, 30, 40, 36, 36, 46, 39, 51, 45)
  line(glow, 37, 39, 46, 42, 49, 47)
  line(pine, 57, 46, 65, 39, 74, 38)
  line(lime, 59, 46, 70, 40, 77, 41)
  poly(bottle, 16, 64, 19, 47, 28, 43, 40, 47, 51, 57, 42, 68, 25, 71)
  poly(bottle, 56, 57, 69, 47, 82, 43, 95, 48, 93, 58, 82, 69, 65, 68)
  // The far eye is deeper under the furrow. Keep a band of lit iris under each lid.
  if (!s.squint) {
    poly(ink, 18, 50, 25, 46, 35, 48, 48, 57, 43, 64, 33, 67, 23, 63)
    poly(warm, 22, 51, 30, 50, 42, 55, 45, 59, 40, 63, 30, 63, 25, 59)
    const far = 34 + round(gaze * 0.65)
    oval('#ac3b12', far, 57, 7, 7)
    oval('#ff8216', far, 58, 6, 5)
    oval(ink, far + 1, 56, 3, 6)
    box(whiteHot, far - 4, 55, 3, 2)
    box(glow, far + 3, 60, 2)
    poly(ink, 18, 45, 30, 44, 44, 52, 49, 59, 39, 54, 28, 50, 20, 51)
    poly(ink, 56, 57, 66, 49, 83, 44, 92, 46, 87, 58, 81, 65, 70, 67, 61, 63)
    poly(warm, 61, 58, 71, 53, 83, 49, 88, 49, 83, 59, 78, 63, 68, 64)
    const iris = 73 + gaze
    oval('#9f3215', iris, 56, 9, 9)
    oval('#f9610f', iris, 57, 8, 7)
    oval('#ffbf0a', iris, 60, 6, 4)
    oval(ink, iris - 1, 55, 4, 7)
    box(whiteHot, iris - 5, 54, 4, 3)
    box(whiteHot, iris + 4, 59, 2, 2)
    line(glow, iris - 2, 63, iris + 3, 62)
    poly(ink, 55, 58, 62, 49, 81, 42, 93, 44, 90, 49, 80, 49, 68, 54, 60, 59)
    line(ink, 62, 62, 70, 66, 80, 64, 87, 58)
  } else {
    poly(ink, 19, 53, 29, 59, 44, 61, 42, 64, 27, 63)
    poly(ink, 60, 60, 74, 58, 89, 52, 82, 60, 69, 63)
  }
  poly(pine, 17, 51, 24, 39, 36, 41, 48, 51, 51, 58, 39, 49, 28, 46, 21, 48)
  poly(lime, 19, 46, 24, 39, 33, 40, 43, 47, 33, 44, 27, 43)
  poly(pine, 55, 57, 64, 44, 81, 38, 89, 40, 96, 48, 84, 44, 75, 46, 63, 52)
  poly(lime, 60, 50, 67, 43, 80, 39, 87, 40, 80, 42, 71, 46)
  line(glow, 65, 45, 77, 40, 82, 40)
  line(leaf, 67, 67, 76, 69, 84, 65)
  line(tar, 76, 71, 87, 66, 91, 60)
  line(lime, 24, 64, 30, 67, 36, 67)
  // Chin follows the hinge. Both upper canines stay on the skull.
  poly(ink, 18, 78, 42, 81, 81, 76, 88, 87, 73, 102 + jaw, 56, 110 + jaw, 35, 107 + jaw, 22, 98 + jaw)
  poly(pine, 23, 91, 40, 97 + jaw, 58, 98 + jaw, 79, 90 + jaw, 73, 100 + jaw, 58, 107 + jaw, 39, 105 + jaw, 28, 100 + jaw)
  poly(leaf, 28, 97 + jaw, 44, 100 + jaw, 58, 99 + jaw, 69, 96 + jaw, 59, 103 + jaw, 41, 104 + jaw)
  if (jaw > 3) {
    poly(pulp, 29, 89, 66, 90, 71, 86, 66, 94 + jaw, 46, 98 + jaw, 33, 95 + jaw)
    poly(ink, 33, 87, 68, 87, 63, 90 + jaw, 48, 89 + jaw, 37, 92 + jaw)
    poly(tongue, 35, 94 + jaw, 39, 89 + jaw, 50, 86 + jaw, 59, 88 + jaw, 63, 93 + jaw, 53, 96 + jaw, 41, 96 + jaw)
    line('#ff9773', 39, 92 + jaw, 44, 89 + jaw, 48, 89 + jaw)
  }
  poly('#f5d68d', 28, 88, 38, 84, 58, 84, 73, 83, 67, 89, 61, 90, 58, 95, 54, 90, 37, 90, 34, 94)
  poly(whiteHot, 33, 87, 56, 85, 66, 86, 60, 89, 58, 93, 57, 89, 40, 89)
  poly(warm, 26, 88 + jaw, 33, 94 + jaw, 44, 95 + jaw, 62, 93 + jaw, 70, 86 + jaw, 68, 96 + jaw, 55, 98 + jaw, 33, 98 + jaw)
  if (jaw < 4) {
    poly('#f6cd73', 33, 89, 41, 88, 60, 87, 66, 88, 62, 93 + jaw, 42, 95 + jaw, 35, 93)
    poly(whiteHot, 35, 89, 44, 88, 57, 88, 55, 91, 40, 92)
    line('#955242', 34, 93, 42, 92, 54, 92, 62, 91)
    line('#aa6143', 39, 93, 39, 96)
    line('#b5823c', 57, 92, 56, 94)
    poly(whiteHot, 29, 92, 29, 85, 34, 92)
    poly(whiteHot, 62, 92, 67, 83, 68, 92)
  }
  line(pine, 42, 96 + jaw, 46, 97 + jaw)
  // Paired flews sit on either side of the broad wet nose.
  poly(tar, 13, 76, 23, 66, 36, 65, 45, 59, 54, 58, 63, 64, 79, 69, 92, 80, 84, 94, 75, 96, 63, 88, 52, 86, 47, 89, 35, 86, 25, 94, 17, 91)
  poly(leaf, 19, 75, 31, 69, 43, 61, 53, 59, 66, 67, 79, 73, 85, 82, 76, 91, 65, 85, 51, 83, 41, 83, 26, 89, 18, 85)
  poly(lime, 20, 74, 32, 69, 41, 63, 52, 62, 60, 66, 50, 73, 34, 78, 25, 85, 19, 83)
  poly(glow, 19, 77, 28, 71, 40, 68, 35, 73, 26, 76, 21, 81)
  poly(pine, 47, 78, 62, 67, 74, 71, 86, 77, 86, 85, 78, 92, 70, 88, 58, 85, 47, 86)
  poly(leaf, 48, 79, 63, 68, 74, 72, 83, 79, 77, 86, 68, 84, 57, 81, 49, 84)
  poly(lime, 55, 75, 64, 69, 72, 72, 79, 78, 71, 76, 75, 79, 63, 77, 59, 80, 54, 80)
  line(tar, 83, 71, 91, 79, 90, 86, 84, 92)
  line(leaf, 90, 68, 95, 76, 93, 84)
  line(mint, 96, 65, 101, 74, 98, 87, 91, 95)
  line('#40c793', 93, 90, 84, 99, 74, 103 + jaw)
  line('#71e56b', 16, 73, 19, 84, 24, 89)
  line('#10a990', 23, 94, 33, 102 + jaw, 41, 104 + jaw)
  line('#88faaa', 93, 86, 90, 92, 85, 96)
  // The short muzzle creases just before he bares his teeth.
  if (jaw > 2) {
    line(tar, 22, 75, 27, 72, 35, 72)
    line(lime, 25, 74, 31, 72)
    line(tar, 61, 71, 71, 70, 80, 75)
    line(lime, 64, 72, 70, 71, 77, 74)
  }
  for (const [x, y] of [
    [23, 80],
    [27, 76],
    [30, 80],
    [62, 77],
    [68, 79],
    [64, 82],
    [74, 81],
  ])
    box(bottle, x, y, 2)
  poly(ink, 30, 69, 35, 65, 46, 64, 59, 65, 63, 70, 59, 76, 49, 83, 49, 88, 45, 86, 43, 82, 34, 77)
  poly('#373252', 32, 69, 37, 66, 52, 65, 60, 68, 55, 70, 47, 70, 42, 74)
  poly('#58587d', 34, 68, 42, 66, 56, 67, 51, 68, 43, 68, 39, 70)
  line(mint, 35, 68, 42, 66, 49, 66)
  box(ice, 37, 67, 4)
  line('#485074', 55, 76, 60, 71)
  const flare = round(2 * s.snort)
  for (const side of [-1, 1]) {
    const cx = 46 + side * (9 + flare)
    oval('#070923', cx, 73, 2 + flare, 1 + flare)
    line('#353959', cx - 2, 75 + flare, cx, 76 + flare, cx + 2, 75 + flare)
  }
  line(bottle, 40, 62, 47, 60, 54, 62)
  line(glow, 39, 64, 46, 62, 50, 63)
  line(leaf, 17, 69, 19, 66, 21, 66)
  // Wind-cut crown, outline picked up by the torn roof behind him.
  poly(
    tar,
    19,
    42,
    24,
    29,
    20,
    25,
    33,
    26,
    32,
    18,
    40,
    21,
    46,
    12,
    50,
    17,
    64,
    10,
    62,
    15,
    77,
    12,
    74,
    18,
    89,
    19,
    85,
    22,
    94,
    29,
    91,
    40,
    79,
    32,
    66,
    28,
    52,
    33,
    46,
    28,
    37,
    32,
    39,
    27,
    28,
    34,
    28,
    31,
  )
  poly(bottle, 25, 29, 36, 26, 36, 22, 42, 24, 52, 17, 50, 22, 64, 14, 61, 20, 76, 16, 73, 20, 86, 22, 75, 23, 78, 26, 68, 24, 56, 28, 60, 24, 46, 27, 48, 23, 33, 29)
  poly('#19856b', 42, 21, 57, 14, 52, 18, 65, 13, 63, 16, 49, 22, 52, 19)
  line(mint, 34, 19, 40, 21, 46, 13, 50, 17, 62, 11)
  line(mint, 67, 14, 76, 12, 74, 18, 85, 19)
  line('#43d9bd', 23, 26, 31, 26, 29, 28)
}
const whiteHot = '#ffffe2'

export function drawHulkFace(p: PortraitPixels, action: string, frame: number) {
  corso(posePen(p), pose(action, frame))
}

export function drawHulkCharacter(p: PortraitPixels, action: string, frame: number) {
  const s = pose(action, frame)
  const { x, y, t, tense } = s
  const q = posePen(p)
  const { layer, line, poly, box } = q
  const body = joint(54, 126, -0.12 * tense, -3 * tense, round(s.lower * 0.64) + s.breath)
  layer(body)
  poly(ink, -20, 102, 6, 78, 42, 71, 87, 66, 120, 69, 146, 99, 157, 182, -15, 182)
  poly(bottle, -13, 109, 9, 83, 38, 78, 81, 73, 110, 69, 144, 97, 154, 169, -17, 180)
  poly(pine, -10, 100, 14, 82, 29, 94, 35, 111, 54, 120, 54, 134, 23, 141, -15, 130)
  poly(leaf, -11, 103, 7, 85, 13, 85, 11, 96, 19, 111, 3, 108, -7, 117)
  poly(lime, -3, 96, 6, 85, 11, 84, 6, 91, 9, 97, 2, 95, -6, 103)
  line(mint, 0, 91, 10, 82, 17, 83)
  poly(tar, 21, 106, 44, 112, 57, 122, 85, 106, 102, 96, 76, 119, 67, 125, 60, 144, 56, 136, 55, 125, 34, 115)
  poly(pine, 67, 126, 86, 111, 97, 96, 113, 93, 107, 124, 89, 139, 59, 138)
  poly(leaf, 76, 124, 94, 107, 105, 106, 93, 123, 65, 135)
  line('#25bd87', 76, 126, 87, 117, 92, 110)
  poly(tar, -13, 128, 31, 140, 57, 135, 87, 140, 108, 156, 126, 175, -16, 177)
  poly(depth, -10, 137, 19, 140, 33, 150, 29, 143, 55, 150, 63, 144, 76, 149, 98, 159, 115, 178, -10, 184)
  poly(bruise, -2, 140, 10, 147, 29, 151, 23, 152, 32, 160, 11, 153, 0, 154)
  line('#9861aa', 0, 141, 16, 147, 21, 147)
  line(pine, 0, 125, 17, 131, 38, 135)
  const swell = round(s.snort * 4)
  poly('#25833d', 0, 110 - swell, 10, 107 - swell, 24, 114, 20, 114, 35, 122, 20, 120, 8, 115 - swell)
  line('#65b432', 0, 110 - swell, 8, 107 - swell, 17, 111 - swell)
  line(leaf, 10, 122 - swell, 24, 127 - swell, 37, 129)
  // Back deltoid rolls upwards before the near fist leaves the concrete.
  const arm = round(tense * 19 + track(t,[0,0],[11,1],[14,2],[16,-7],[18,2],[23,0]))
  poly(ink, 77, 98, 83, 75 - arm, 104, 62 - arm, 124, 66 - arm, 144, 87 - arm, 161, 130, 126, 145, 104, 133, 93, 110)
  poly(pine, 84, 98, 93, 72 - arm, 104, 65 - arm, 123, 68 - arm, 140, 85 - arm, 151, 127, 126, 140, 103, 128)
  poly(leaf, 94, 97, 102, 67 - arm, 116, 67 - arm, 132, 77 - arm, 140, 93 - arm, 121, 83 - arm)
  poly(lime, 103, 70 - arm, 110, 66 - arm, 125, 71 - arm, 133, 79 - arm, 125, 76 - arm, 119, 76 - arm)
  line(mint, 97, 67 - arm, 108, 63 - arm, 124, 67 - arm, 138, 79 - arm)
  line('#1ee9df', 128, 69 - arm, 141, 84 - arm, 145, 98 - arm)
  poly(bottle, 97, 100, 110, 88 - arm, 123, 87 - arm, 136, 91 - arm, 128, 94 - arm, 119, 92 - arm, 110, 105 - arm, 124, 104 - arm, 120, 115 - arm, 107, 123 - arm)
  poly(leaf, 102, 94 - arm, 111, 83 - arm, 124, 80 - arm, 136, 85 - arm, 122, 84 - arm, 115, 86 - arm, 110, 93 - arm)
  poly('#57be57', 100, 99 - arm, 110, 89 - arm, 115, 88 - arm, 112, 94 - arm)
  line('#24cc94', 131, 84 - arm, 140, 92 - arm, 142, 101 - arm)
  line(leaf, 115, 105 - arm, 117, 100 - arm, 123, 97 - arm)
  line(tar, 97, 116 - arm, 110, 122 - arm, 117, 119 - arm)
  line('#367a50', 96, 106 - arm, 108, 111 - arm, 112, 111 - arm)
  poly('#263052', -2, 128, 11, 137, 22, 132, 21, 140, 44, 133, 39, 141, 62, 141, 71, 135, 67, 144, 75, 145, 85, 158, -5, 156)
  poly('#693891', 0, 131, 10, 140, 18, 136, 19, 144, 35, 138, 28, 145, 48, 142, 57, 146, 31, 149, 21, 147, 9, 150, 0, 147)
  line('#ce6fb3', 0, 131, 10, 140, 21, 133, 18, 139)
  line('#b46bd3', 25, 140, 41, 134, 38, 140)
  line(bruise, 52, 144, 61, 144, 68, 140)
  // Compressed biceps fold in front of the shoulder, behind the raised wrist.
  poly(bottle, 98,100, 109,106-arm, 126,96-arm, 139,105-arm, 144,134, 130,139, 108,130)
  poly(pine, 104,108, 113,103-arm, 127,98-arm, 137,110-arm, 141,124, 124,132, 110,127)
  poly(leaf, 103,104, 114,99-arm, 128,97-arm, 130,102-arm, 117,106-arm, 113,115, 120,120)
  line('#43bf84',102,98,112,95-arm,121,94-arm)
  line('#087460',117,118,132,128,144,123)
  line(bottle,103,117,110,127,121,132)
  corso(q, s)
  // Elbow traces a wider arc than the wrist. The hand grows towards the camera.
  const e = round(track(t, [0,143], [5,139], [11,153], [16,134], [21,138], [24,145], [33,143]))
  const h = round(track(t, [0,123], [3,132], [10,89], [12,87], [15.5,119], [19,122], [25,106], [33,123]))
  // Each cross-section is normal to the forearm so the wrist stays attached
  // as the knuckles roll from above the elbow to in front of it.
  const angle = Math.atan2(h-y,e-x)
  const length = Math.hypot(e-x,h-y)
  const armAxis = joint(0,0,angle,x,y)
  layer((u,v)=>armAxis(u*length/45,v))
  poly(ink,-10,-13,12,-18,21,-23,37,-24,50,-16,55,-2,49,16,37,23,19,19,-7,13)
  poly(bottle,-8,-12,17,-18,28,-21,40,-20,51,-12,51,6,42,19,22,17,2,13)
  poly(pine,2,-13,27,-20,42,-16,45,-7,39,6,21,12,2,8)
  poly(leaf,9,-14,24,-20,35,-19,41,-13,26,-14,19,-10,25,-11,21,-6)
  poly(lime,16,-17,24,-20,30,-19,26,-17,23,-18)
  line(mint,19,-21,28,-23,37,-22,43,-19)
  line(leaf,31,13,42,8,45,3)
  line(tar,17,9,28,7,35,4)
  line('#42bd86',19,15,33,18,43,14)
  line(bottle,20,-13,27,-16,33,-15)
  line(lime,26,-11,33,-13,38,-11)
  if (t>=13 && t<15) {
    layer()
    const streak = round((t-12)*11)
    for (const [offset, rise] of [[-18,4],[11,1],[16,9]]) {
      line('#b1f3ae', x+offset,y-18-rise,x+offset+7,y-18-streak-rise)
    }
  }
  const scale = track(t, [0, 0.93], [3,0.98], [10, 0.8], [12, 0.86], [15, 1.28], [18, 1.28], [24, 1.04], [33, 0.93])
  const rotate = joint(0, 0, track(t, [0, -0.22], [6, -0.48], [11, 0.38], [15, 0], [18, 0], [25, -0.32], [33, -0.22]), x, y)
  const squash = track(t,[0,0],[14,0],[15,1],[16.5,0],[18,0.14],[20,0])
  layer((a, b) => rotate(a * scale * (1+0.06*squash), (b + (19-b)*0.09*squash) * scale))
  poly(ink, -23, -2, -19, -17, -9, -24, 11, -25, 24, -13, 27, 3, 21, 14, 11, 19, -16, 19, -23, 10)
  poly(bottle, -21, -2, -16, -16, -7, -22, 10, -22, 22, -12, 24, 3, 19, 12, 11, 16, -14, 16, -21, 9)
  poly(leaf, -19, -2, -15, -15, -8, -21, 9, -21, 22, -12, 23, 2, 14, -5, 2, -4)
  poly(lime, -17, -9, -13, -15, -5, -20, 9, -20, 19, -11, 9, -13, 4, -10, -2, -13)
  line(mint, -13, -17, -8, -22, 10, -23, 16, -18)
  for (const [a, b] of [
    [12, 0],
    [0, -2],
    [-12, -1],
  ]) {
    poly(tar, a - 8, b + 1, a - 6, b - 7, a + 2, b - 9, a + 8, b - 3, a + 7, b + 9, a + 2, b + 15, a - 6, b + 13)
    poly(pine, a - 6, b + 1, a - 4, b - 6, a + 2, b - 7, a + 6, b - 3, a + 5, b + 8, a + 1, b + 13, a - 5, b + 11)
    poly(leaf, a - 5, b + 2, a - 4, b - 5, a + 2, b - 7, a + 6, b - 2, a + 4, b + 3, a, b + 1, a - 4, b + 5)
    poly(lime, a - 5, b - 1, a - 3, b - 5, a + 1, b - 6, a + 4, b - 3, a + 1, b - 2)
    line('#deff87', a - 4, b - 4, a, b - 7, a + 3, b - 5)
    line(bottle, a - 4, b + 7, a + 2, b + 8)
    line(leaf, a-4,b+9,a+1,b+10,a+4,b+8)
    poly('#1e6749',a-4,b+6,a-1,b+4,a+2,b+5,a+3,b+7,a,b+7)
    line(lime,a-3,b+5,a,b+4,a+2,b+5)
    line(tar,a+5,b-1,a+4,b+2)
    line(leaf,a-5,b-9,a-3,b-12,a+2,b-13)
    line('#41d586', a - 3, b + 11, a + 2, b + 12, a + 5, b + 9)
  }
  poly(tar, -24, -5, -18, -12, -9, -10, -5, -4, -11, 4, -20, 10, -26, 7)
  poly(pine, -22, -4, -18, -10, -10, -8, -8, -4, -13, 2, -20, 8, -24, 5)
  poly(lime, -22, -4, -18, -10, -12, -7, -15, -4, -21, 0)
  line(glow, -21, -5, -18, -9, -13, -7)
  line('#45d8b8', 20, -12, 24, -6, 26, 4, 21, 13)
  if (t >= 15 && t <= 18) box(mint, 0, 14, 4)
  line('#8df9bd', 13, -12, 20, -10, 23, -6)
  line('#d6ee72', -11, -16, -6, -18, 3, -19)
  line(pine, 0, -14, 6, -15, 12, -14)
}

export function drawHulk(p: PortraitPixels, action: string, frame: number) {
  const { box, poly, line } = p
  const t = action === 'signature' ? frame / 2 : 0
  box('#123551', 0, 0, 144, 160)
  for (const [i, c] of ['#116183', '#1095ac', '#32c8bb', '#9effd1', '#e1ffdb'].entries()) {
    poly(c, 0, 74 - i * 2, 27 + i * 7, 0, 124 - i * 9, 0, 145, 65 + i * 3, 142, 109, 0, 94)
  }
  for (let n = 0; n < 34; n++) {
    const x = (n * 47) % 144,
      y = (n * 31) % 86
    line(n % 3 ? '#75decd' : ice, x, y, x + round((x - 60) * 0.18), y + round((y - 64) * 0.21))
  }
  for (const [x, y] of [
    [1, 9],
    [22, 10],
    [96, 2],
    [116, 16],
    [128, 34],
    [-12, 57],
    [126, 62],
  ]) {
    poly('#102137', x - 8, y + 5, x + 8, y - 6, x + 22, y + 2, x + 19, y + 18, x - 1, y + 13)
    poly('#2b4761', x - 8, y + 5, x + 7, y - 5, x + 18, y + 2, x + 8, y + 9)
    line('#76a6a2', x - 2, y + 11, x + 16, y + 16, x + 21, y + 6)
    line('#3193a1', x + 5, y - 5, x + 13, y + 1)
  }
  spill(p, 0x2bf9de, 86, 25, 75, 52, .56)
  drawHulkCharacter(p, action, frame)
  // Concrete chips jump together, then settle separately after the shock.
  const impact = t >= 15 && t < 27
  if (impact) {
    const shock = t - 15
    for (const [x, delay, speed] of [[17, 1, 4], [37, .5, 6], [53, 0, 4], [127, 0, 7]]) {
      const age = shock - delay
      const lift = round(Math.max(0, speed * age - age * age))
      if (!lift) continue
      const u = x + (x > 100 ? 1 : -1) * round(lift * .6)
      const y = 148 - lift
      poly(ink, u - 4, y, u - 2, y - 5, u + 4, y - 4, u + 5, y, u, y + 2)
      line(mint, u - 3, y - 2, u - 1, y - 5, u + 3, y - 4)
    }
  }
  poly(tar, -1, 151, 30, 145, 54, 150, 74, 141, 116, 141, 144, 149, 144, 162, 0, 162)
  poly('#335264', -1, 152, 30, 146, 49, 152, 59, 152, 65, 146, 86, 143, 116, 144, 144, 152, 125, 160, 91, 156, 74, 162, 52, 155, 27, 154)
  line('#669898', 11, 149, 28, 146, 48, 152, 62, 150, 69, 145, 90, 143)
  line(bottle, 89, 146, 109, 146, 132, 150)
  // Contact shadow tightens under the fist; the cracks recede as dust covers them.
  const shadow = round(track(t,[0,10],[3,14],[8,0],[13,0],[15,29],[19,29],[23,6],[33,10]))
  if (shadow>0) {
    const cx=round(track(t,[0,110],[15,101],[19,101],[26,114],[33,110]))
    p.oval(tar,cx,145,shadow,2)
  }
  if (impact) {
    const f = t - 15
    spill(p, 0x6dffbc, 95, 141, 68, 39, .78 * Math.max(0, 1 - f / 4))
    const crack=f<4?ink:f<7?tar:'#335264'
    poly(crack, 57, 152, 80, 140, 109, 141, 123, 147, 103, 150, 96, 161, 92, 152, 79, 149)
    const spread = Math.min(1,f/2)
    line(crack,76,144,65,150,65-round(18*spread),147,62-round(28*spread),155)
    line(crack,111,145,122,151,126+round(13*spread),151,138,157)
    line(f<4?mint:'#669898', 43, 142, 65, 147, 80, 141, 91, 142)
    line(f<4?'#49c9c5':'#335264', 105, 142, 112, 140, 144, 150)
    for (const side of [-1,1]) {
      const edge=101+side*round(24+f*6)
      const r=round(track(f,[0,1],[4,7],[8,5],[12,0]))
      if (r>0) {
        p.oval('#68989a',edge,141-round(f/3),2*r,r)
        p.oval('#4c747a',edge+4*side,143,r+4,r)
        p.oval('#8cc6b6',edge-side*5,138,r,Math.max(1,r-3))
        line('#a4e0ce',edge,139-r,edge-5*side,137-r)
      }
    }
    if (f < 1.5) {
      poly(ice, 45, 133, 71, 140, 99, 141, 126, 138, 141, 130, 126, 142, 74, 145)
      line(whiteHot, 54, 126, 69, 137, 62, 129)
      line(mint, 126, 133, 138, 119)
    }
    for (let j = 0; j < 12; j++) {
      const dir = j % 2 ? -1 : 1
      const x = 101 + dir * (24 + round(f * (2.8 + (j % 4)))) + (j % 3)
      const y = 140 - round(f * (4 + (j % 5) * (dir < 0 ? 0.65 : 1.7)) - f * f * 0.8) - (j % 3)
      const r = 1 + (j % 4)
      poly(ink, x - r, y - 1, x + 2, y - r, x + r, y, x + 1, y + r, x - r, y + 1)
      line('#b3cabe', x - r, y - 1, x + 2, y - r, x + r, y)
    }
  }
}
