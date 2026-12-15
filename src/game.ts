export const packs = [
  {
    name: '星空漫游',
    english: 'COSMIC VOYAGE',
    type: '星',
    tones: ['#241876', '#4641df', '#8f76ff', '#ffabe5', '#7deaff'],
    fur: ['#ffb647', '#ed7540'],
  },
  {
    name: '樱花物语',
    english: 'SAKURA TALES',
    type: '花',
    tones: ['#8c2456', '#e34287', '#fa77ae', '#ffdaca', '#ffe977'],
    fur: ['#ffadac', '#ee7794'],
  },
  {
    name: '深海奇遇',
    english: 'OCEAN DREAMS',
    type: '水',
    tones: ['#083782', '#0083c6', '#28cfc4', '#b0ffdd', '#fff2b0'],
    fur: ['#64cff2', '#4484d8'],
  },
  {
    name: '落日飞行',
    english: 'SUNSET FLIGHT',
    type: '日',
    tones: ['#9d272e', '#ee6635', '#ffac4d', '#ffe19d', '#ffedab'],
    fur: ['#ffbf45', '#e08337'],
  },
  {
    name: '月夜幻境',
    english: 'LUNAR MAGIC',
    type: '月',
    tones: ['#16114e', '#392381', '#8744cd', '#fd9eff', '#accfff'],
    fur: ['#a395ef', '#6953ba'],
  },
]

export const ranks = ['N', 'R', 'SR', 'SSR'] as const
export type Rank = (typeof ranks)[number]

const names = [
  ['彗尾', '米粒', '铃星', '波波', '光年', '小熊座', '银河', '星芒'],
  ['樱饼', '春卷', '粉团', '小桃', '绯雨', '朝露', '花火', '千樱'],
  ['浪花', '泡芙', '薄荷', '小满', '浪屿', '珊瑚', '蓝鲸', '深蓝'],
  ['橘子', '焦糖', '蛋黄', '柿饼', '小暑', '流萤', '曙光', '日冕'],
  ['月饼', '芋圆', '黑豆', '雾凇', '星尘', '夜航', '满月', '极光'],
]
const roles = ['见习生', '侦察员', '通讯员', '探险家', '领航员', '工程师', '守护者', '旅行家']
const stories = [
  '随身带着一本空白的日记，等着第一场流星雨。',
  '能听见三公里外打开鱼罐头的声音。',
  '把藏在电波里的问候，翻译成一声声喵。',
  '找遍了整个星系，还是最喜欢纸箱里的风景。',
  '即使地图被揉成了纸团，也能找到回家的路。',
  '用一根胡须修好了飞船，代价是打了个喷嚏。',
  '每到夜里，都会为迷路的旅伴点亮信标。',
  '已经绕银河飞了七圈，还没想好在哪里停下。',
]
export const stats = ['勇气', '好奇', '运气', '亲和', '敏捷', '专注']
export const cards = packs.flatMap((pack, set) =>
  names[set].map((name, i) => {
    const id = set * names[set].length + i
    const attributes = stats.map((_, j) => 25 + i * 4 + ((id * 37 + j * 29 + j * id * 5) % 47))
    return {
      id,
      set,
      name,
      pack,
      rank: ranks[[0, 0, 0, 1, 1, 1, 2, 3][i]],
      style: i,
      role: roles[i],
      story: stories[i],
      attributes,
      power: attributes.reduce((sum, v) => sum + v, 0),
      serial: String(id + 1).padStart(3, '0'),
    }
  }),
)
export type Card = (typeof cards)[number]

// The first four slots are shuffled so that the opening can start
// with either a common dissolve or a rare flip.
export function draw(set: number) {
  const pool = cards.filter((c) => c.set === set)
  const pick = (list: Card[]) => list.splice(Math.floor(Math.random() * list.length), 1)[0]
  const standard = pool.filter((c) => c.rank === 'N' || c.rank === 'R')
  const special = pool.filter((c) => c.rank === 'SR' || c.rank === 'SSR')
  return [...Array.from({ length: 4 }, () => pick(standard)), pick(special)]
}
