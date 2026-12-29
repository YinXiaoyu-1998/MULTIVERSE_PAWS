// All printed faces, backs, sleeves, pages and wrappers follow this ratio.
const width = 180
const height = width * 2
export const cardGeometry = { width, height, ratio: width / height } as const

// Allow four percent of each leaf for the rings.
export const binderPageRatio = cardGeometry.ratio * 1.04
