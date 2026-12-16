// Shared, hand-lettered outlines for the embossed logo and the foil wrapper.
// The outer loop and counters use the same 10-unit cap height.
const glyphs = {
  M: ['0 10 0 0 2 0 5 4 8 0 10 0 10 10 7.5 10 7.5 4.5 5 8 2.5 4.5 2.5 10'],
  U: ['0 0 2.5 0 2.5 7.6 5.5 7.6 5.5 0 8 0 8 8 6 10 2 10 0 8'],
  L: ['0 0 2.5 0 2.5 7.6 7 7.6 6.4 10 0 10'],
  T: ['0 0 8 0 8 2.3 5.3 2.3 5.3 10 2.7 10 2.7 2.3 0 2.3'],
  I: ['0 0 2.6 0 2.6 10 0 10'],
  V: ['0 0 2.6 0 4.7 6.8 6.8 0 9.4 0 6.1 10 3.3 10'],
  E: ['0 0 7.4 0 7 2.2 2.5 2.2 2.5 3.9 6.5 3.9 6.5 6 2.5 6 2.5 7.8 7.4 7.8 7 10 0 10'],
  R: [
    '0 0 6.3 0 8 1.7 8 5 6.3 6.5 8.6 10 5.6 10 3.6 6.8 2.5 6.8 2.5 10 0 10',
    '2.5 2.2 5.4 2.2 5.4 4.6 2.5 4.6',
  ],
  S: [
    '1.7 0 8.2 0 7.5 2.3 2.6 2.3 2.6 3.8 6.7 3.8 8.3 5.4 8.3 8.3 6.6 10 0 10 .7 7.7 5.7 7.7 5.7 6.1 1.7 6.1 0 4.4 0 1.7',
  ],
  P: ['0 0 6.4 0 8.1 1.7 8.1 5.3 6.4 7 2.7 7 2.7 10 0 10', '2.7 2.3 5.5 2.3 5.5 4.7 2.7 4.7'],
  A: ['0 10 3.4 0 7.1 0 10.5 10 7.6 10 7 8 3.5 8 2.9 10', '4 5.9 5.25 2.4 6.5 5.9'],
  W: ['0 0 2.8 0 4 6.6 5.6 1.8 7.6 1.8 9.2 6.6 10.4 0 13.2 0 11 10 8.1 10 6.6 6 5.1 10 2.2 10'],
}

function lettering(word: string, spacing: number) {
  let width = 0
  const loops: number[][] = []
  for (const letter of word) {
    if (letter === ' ') {
      width += 4
      continue
    }
    let advance = 0
    for (const loop of glyphs[letter as keyof typeof glyphs]) {
      loops.push(
        loop.split(' ').map((value, i) => {
          if (i % 2) return Number(value)
          advance = Math.max(advance, Number(value))
          return width + Number(value)
        }),
      )
    }
    width += advance + spacing
  }
  return {
    width: width - spacing,
    loops,
    path: loops.map((points) => 'M' + points.join(' ') + 'Z').join(''),
  }
}

export const gameName = 'MULTIVERSE PAWS'
export const wordmark = {
  full: lettering(gameName, 1.2),
  top: lettering('MULTIVERSE', 1.75),
  bottom: lettering('PAWS', 0.9),
}
