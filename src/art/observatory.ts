import { gradient, pixels, random, surface, type Context } from './pixel'

// This panorama is painted once per resize on a low-resolution integer grid.
// Keep the horizon and silhouettes out of the pack and its two controls.
function planet(ctx: Context, x: number, y: number, r: number) {
  const { box, star } = pixels(ctx)
  const rings = (front: boolean) => {
    for (let s = 0; s < r * 10; s++) {
      const a = Math.PI * s / (r * 10) + (front ? 0 : Math.PI)
      for (let j = 0; j < 3; j++) {
        const dx = Math.cos(a) * (r * 1.7 + j * 2)
        const dy = Math.sin(a) * (r * .28 + j * .43)
        box(['#6769bd','#dca8db','#8072b4'][j], x + dx, y + dy - dx * .38)
      }
    }
  }
  rings(false)
  for (let j = -r; j <= r; j++) {
    const span = Math.floor(Math.sqrt(r * r - j * j))
    for (let i = -span; i <= span; i++) {
      const line = j + i * .36
      const shade = ((i - r * .48) ** 2 + (j - r * .31) ** 2) / r ** 2
      const ink = shade > 1.84 ? '#ffdd9a' : shade > 1.4 ? '#f59a97' : shade > 1.13 ? '#c379ac' :
        shade > .88 ? '#975d9e' : line > r * .37 ? '#3e3877' : '#55408a'
      box(Math.floor(line) % 6 === 0 && shade < 1.15 ? '#71509e' : ink, x + i, y + j)
    }
  }
  rings(true)
  star('#fff3bf', x - r * 1.47, y + r * .76, 2)
}

// Ridges of clouds and long, scattered bands of reflected sky.
function clouds(ctx: Context, horizon: number, scale: number, palette: string[], seed: number) {
  const { width: w, height: h } = ctx.canvas
  const { box, oval } = pixels(ctx)
  const rand = random(seed)
  const heads = []
  for (let x = -scale; x < w + scale;) {
    const r = Math.round(scale * (.28 + rand() * .65))
    const y = Math.round(horizon + Math.sin(x / scale * .77) * scale * .32 +
      (.6 - Math.abs(x / w - .5)) * scale)
    heads.push({ x, y, r }, { x: x + Math.round(r * .8), y: y - 1, r: Math.ceil(r * .44) })
    box(palette[2], x, y, r + 3, h)
    x += Math.max(1, Math.round(r * .82))
  }
  for (let j = 0; j < 3; j++) {
    for (const { x, y, r } of heads) {
      oval(palette[j], x + Math.floor(j * r * .06), y + Math.floor(j * r * .25), r, Math.ceil(r * .7))
    }
  }
  for (let k = 0; k < w * .35; k++) {
    box(palette[k % 2] + '70', rand() * w, horizon + rand() * scale * 1.3, 1 + rand() * scale * .6)
  }
}

function dome(ctx: Context) {
  const { box, oval, path, star } = pixels(ctx)
  // A small hilltop observatory, lit windows and an angled telescope.
  box('#14142e', -24, -12, 45, 15)
  box('#2a2452', -21, -20, 34, 22)
  oval('#171736', -2, -20, 16, 14)
  oval('#9c78ac', -2, -21, 15, 13)
  oval('#504687', 0, -20, 15, 13)
  oval('#25234d', 2, -20, 13, 13)
  for (let i = 0; i < 13; i++) {
    const edge = Math.floor(Math.sqrt(169 - i * i))
    box('#7760a1', -2 - Math.floor(edge * .56), -21 - i, 1, 1)
  }
  box('#141631', -21, -21, 39, 22)
  box('#514478', -20, -20, 37, 1)
  box('#8470ad', -20, -22, 37)
  box('#302958', -17, -16, 30, 16)
  for (let i = -15; i < 12; i += 6) {
    box('#d57676', i, -15, 3, 5)
    box('#ffdb95', i, -15, 2, 3)
  }
  box('#11132f', -17, -8, 30, 9)
  box('#ffce80', -8, -6, 4, 6)
  path('#121735', 3, -9, -29, -21, -39)
  path('#75659c', 1, -10, -31, -22, -41)
  path('#231e42', 2, -25, -38, -20, -43)
  path('#ce96ab', 0, -27, -39, -21, -45)
  star('#fff4c4', -24, -45, 2)
  box('#12132c', 16, -31, 1, 23)
  box('#ffac83', 16, -32, 1, 2)
}

// The two observers face into the scene. Their silhouettes remain distinct
// even on the narrowest view: upright ears and a curled tail, then floppy ears.
function companions(ctx: Context) {
  const { box, path, oval } = pixels(ctx)
  const ink = '#0b0d23'
  // Curled tail and hindquarters.
  path('#51477c', 2, -6, -3, -15, -1, -24, -3, -27, -8, -25, -12)
  path(ink, 2, -6, -2, -15, 0, -24, -2, -27, -7, -25, -11)
  oval('#444072', -7, -8, 8, 10)
  oval(ink, -8, -7, 8, 10)
  oval('#42376e', -6, -15, 6, 9)
  oval(ink, -7, -15, 6, 9)
  oval('#8070a6', -6, -22, 9, 8)
  for (let j = 0; j < 9; j++) {
    box('#a485b4', -14, -33 + j, j + 1)
    box('#ffd594', 2 - j, -34 + j, j + 1)
    if (j) {
      box(ink, -14, -33 + j, j)
      box('#211b3c', 3 - j, -33 + j, j)
    }
  }
  oval(ink, -7, -21, 9, 8)
  box('#d87f96', 2, -25, 1, 4)
  box('#ffdc91', 1, -24, 1, 2)
  path('#756cb1', 0, -5, -28, -2, -27, 0, -25)
  box('#de6a4c', -12, -16, 13, 3)
  box('#ffba5d', -10, -16, 10)
  path('#c54850', 1, -12, -15, -17, -13, -22, -15, -25, -14)
  path('#ff9963', 0, -13, -16, -17, -14, -22, -16)
  // A copper spaniel with an indigo cape.
  path('#ac6376', 2, 20, -4, 26, -4, 30, -8, 30, -11)
  path('#41294e', 2, 20, -3, 26, -3, 30, -7)
  oval('#985573', 12, -9, 10, 12)
  oval('#301f40', 11, -9, 9, 12)
  oval('#e19189', 13, -23, 11, 10)
  oval('#895277', 12, -22, 11, 10)
  oval('#41274b', 11, -21, 10, 9)
  oval('#b87479', 6, -23, 5, 8)
  oval('#542e4c', 5, -22, 5, 8)
  oval('#c67369', 21, -23, 5, 8)
  oval('#753b57', 20, -22, 5, 8)
  path('#ffd78d', 0, 10, -33, 15, -33, 19, -31, 22, -31, 25, -28)
  path('#894865', 1, 11, -29, 15, -30, 17, -29)
  box('#e3a185', 25, -26, 1, 5)
  box('#4a6db6', 3, -16, 17, 3)
  box('#79cbf1', 6, -16, 14)
  path('#385493', 1, 18, -14, 22, -12, 25, -13)
  box('#bfdfff', 19, -15, 2)
  box('#191632', -18, 0, 41, 4)
}

function ledge(ctx: Context, right: boolean, x: number, y: number, scale: number) {
  const { path, oval, box } = pixels(ctx)
  const rand = random(right ? 278 : 455)
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(scale, scale)
  const dir = right ? -1 : 1
  if (right) dome(ctx)
  else companions(ctx)
  for (let i = -Math.ceil(ctx.canvas.width / scale); i < 46; i++) {
    const yy = Math.floor((i > 18 ? (i - 18) ** 1.5 / 6 : 0) + Math.sin(i / 12) * 1.7 + rand() * 1.5)
    const drop = i < 5 ? ctx.canvas.height : Math.round((47 - i) * 1.65 + (i % 6) * 1.5)
    box('#0b0d20', dir * i, yy, 1, Math.max(drop, 7))
    if (i > 10 && rand() < .45) box('#191632', dir * i, yy + 4, 1, Math.round(drop * rand() * .72))
    box(i < 26 ? '#272345' : '#171631', dir * i, yy, 1, 3 + rand() * 4)
    if (rand() < .48) box('#61528a', dir * i, yy)
    if ((i < -30 || i > 25) && rand() < .6) {
      const length = Math.floor(rand() * 10)
      path('#0d1028', 0, dir * i, yy, dir * (i + 2), yy - length)
      if (rand() < .3) oval(rand() < .5 ? '#9a82e5' : '#ffbf78', dir * (i + 2), yy - length, 1, 1)
    }
    if (i > 18 && i < 39 && rand() < .22) box('#574985', dir * i, yy + 8, 1, 3 + rand() * 9)
  }
  ctx.restore()
}

export function observatory(width: number, height: number) {
  const w = Math.max(160, Math.round(width / Math.max(1.5, Math.min(height / 264, width / 224))))
  const h = Math.round(height / width * w)
  const ctx = surface(w, h)
  const { box, star, path } = pixels(ctx)
  const rand = random(354)
  const phone = w < h
  const skyline = h * (phone ? .64 : .69)
  box(gradient(ctx, 0, skyline, '#030305', '#090b20', '#161943', '#332860', '#714578', '#d3848c'), 0, 0, w, h)
  for (let i = 0; i < w * h / 265; i++) {
    const x = rand() * w, y = rand() * skyline, r = rand()
    ctx.globalAlpha = (.16 + rand() * .68) * (y < h * (phone ? .17 : .115) ? .16 : 1)
    if (Math.abs(x / w - .5) < .18 && y < h * .28) continue
    if (r < .036) star(i % 2 ? '#ffda86' : '#b5caff', x, y, 2)
    else box(i % 3 ? '#abc7ff' : '#ffe9bb', x, y)
  }
  ctx.globalAlpha = 1
  for (const [x, y, length] of [[.22,.33,30],[.74,.26,12],[.65,.14,14],[.065,.46,18]]) {
    if (phone && x > .6) continue
    for (let i = 0; i < length; i++) {
      ctx.globalAlpha = (1 - i / length) * .7
      box('#a9d4fb', x * w + i, y * h - i * .52)
    }
    ctx.globalAlpha = 1
    star('#fff', x * w, y * h, 1)
  }
  if (!phone || height >= 790) {
    planet(ctx, w * (phone ? .862 : .825), h * (phone ? .177 : .29), Math.round(Math.min(w, h) * (phone ? .05 : .068)))
  }
  // Distant lit wisps interrupt the smooth band of twilight.
  for (let i = 0; i < 42; i++) {
    const x = rand() * w, y = skyline - h * rand() * .22
    path('#dd9be121', 0, x, y, x + 9, y - 1, x + 17, y - 1)
  }
  clouds(ctx, skyline - 3, w * .055, ['#ed9f9c', '#a36a95', '#6b4f90'], 972)
  clouds(ctx, skyline + h * .072, w * .067, ['#9272b8', '#6453a1', '#443978'], 825)
  clouds(ctx, skyline + h * .15, w * .085, ['#544892', '#363367', '#23204c'], 235)
  clouds(ctx, skyline + h * .24, w * .085, ['#352e62', '#1e1c3f', '#101127'], 723)
  const ratio = 1
  ledge(ctx, false, w * (phone ? .085 : .155), h * (phone ? .632 : .807), ratio)
  ledge(ctx, true, w * (phone ? .929 : .89), h * (phone ? .633 : .754), ratio)
  // Keep the selection rail in shadow at the foot of the scene.
  box(gradient(ctx, h * .69, h, '#06060900', '#090b2080', '#060609e8'), 0, h * .69, w, h * .32)
  return ctx.canvas
}
