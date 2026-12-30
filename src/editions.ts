import { portraitSeries } from './art/portraits'
import type { FrameRarity, FrameTraits } from './ui'

export const ranks = ['N', 'R', 'SR', 'SSR', 'UR'] as const satisfies readonly FrameRarity[]
export type Rank = (typeof ranks)[number]

type Series = (typeof portraitSeries)[number]
type Entry = [id: number, name: string, rank: Rank, traits: FrameTraits, story: string, tags?: readonly string[]]
export type PackRelease = { unlockLevel: number; launchId?: string }
type Edition = {
  english: string
  offer?: { name: string; standard: PackRelease; premium?: PackRelease }
  type: string
  tones: string[]
  tabColor: string
  fur: string[]
  roster: Entry[]
}

// IDs track a release even if its level changes. New releases at the same level can use their own IDs.
const seriesA = {
  standard: { unlockLevel: 5, launchId: 'series-a' },
  premium: { unlockLevel: 15, launchId: 'premium-series-a' },
}
const seriesB = {
  standard: { unlockLevel: 6, launchId: 'series-b' },
  premium: { unlockLevel: 16, launchId: 'premium-series-b' },
}

// Printed numbers are permanent collection IDs. Match by full name within the
// series so reordering the art gallery never moves a favorite to another card.
const editions: Record<Series['id'], Edition> = {
  cyberpunk: {
    english: 'CYBERPUNK 2077',
    offer: {
      name: '赛博朋克',
      standard: { unlockLevel: 7, launchId: 'series-c' },
      premium: { unlockLevel: 17, launchId: 'premium-series-c' },
    },
    tabColor: '#ffcf58',
    type: '星',
    tones: ['#161025', '#bc7613', '#fff515', '#f8532a', '#22eaff'],
    fur: ['#ffb647', '#ed7540'],
    roster: [
      [1, '杰克·威尔斯', 'N', ['圣杯', '长剑'], '笑着跟你碰拳，也肯替你挡枪。'],
      [2, '帕南·帕尔默', 'SSR', ['权杖', '星币'], '握住方向盘，带着整支车队穿过恶土。'],
      [3, '竹村五郎', 'N', ['长剑'], '无论身在何处，仍守着保镖的职责。'],
      [4, '罗格·阿曼迪亚斯', 'R', ['星币'], '硬币落回掌心之前，她已算好这一单的价码。'],
      [5, '奥特·坎宁安', 'SR', ['星币'], '她写下的程序，改变了意识的边界。'],
      [6, '艾芙琳·帕克', 'N', ['星币'], '笑着听完每一方的开价，心里早有自己的盘算。'],
      [7, '亚当·重锤', 'SR', ['长剑'], '全身武装，只为冲进火力最密的地方。'],
      [8, '宋昭美', 'R', ['星币', '权杖'], '为争回自由，她敢把接入黑墙的本事押上赌桌。'],
      [9, '所罗门·李德', 'R', ['长剑'], '潜伏多年，耳边始终留着一道命令。'],
      [10, '女 V', 'UR', ['长剑', '权杖'], '夜城的佣兵，偏要亲手改写自己的结局。'],
      [11, '强尼·银手', 'SSR', ['圣杯', '权杖'], '用一把吉他，喊出整座城市的反抗。'],
      [12, '朱迪·阿尔瓦雷兹', 'SR', ['星币'], '把超梦倒回一帧，找出别人漏掉的线索。'],
    ],
  },
  marvel: {
    english: 'MARVEL COMICS',
    offer: { name: '漫威', ...seriesA },
    tabColor: '#ff8d7a',
    type: '花',
    tones: ['#8c183e', '#df3249', '#fa7964', '#ffdac2', '#ffe977'],
    fur: ['#ffadac', '#ee7794'],
    roster: [
      [13, '金刚狼', 'SSR', ['长剑'], '钢爪弹出，迎着最危险的对手扑过去。'],
      [14, '蜘蛛侠', 'UR', ['圣杯', '星币'], '自己造的蛛丝发射器，总先用来接住坠落的人。'],
      [15, '钢铁侠', 'SSR', ['星币'], '每一次打开面甲，脑海里已有下一版战甲。'],
      [16, '美国队长', 'SR', ['长剑', '权杖'], '他举盾走在最前，身后的队伍便有了方向。'],
      [17, '雷神', 'SR', ['长剑'], '雷声响起，持锤的战士已冲在阵前。'],
      [18, '浩克', 'SR', ['长剑'], '怒气攥进拳头，正面迎上庞然大物。'],
      [19, '夜魔侠', 'N', ['长剑'], '听声辨位，用一双短棍守住街区。'],
      [20, '惩罚者', 'N', ['长剑'], '两把枪交替开火，脚下仍是军人的步子。'],
      [21, '死侍', 'R', ['长剑'], '双手刚比完心，转眼又握上了双刀。'],
      [22, '毒液', 'N', ['长剑'], '露出獠牙，猛扑上去和对手短兵相接。'],
      [23, '万磁王', 'R', ['权杖'], '高举一只手，让同胞看见反抗的旗帜。'],
      [24, '末日博士', 'R', ['权杖', '星币'], '既坐上王座，也亲手打造自己的铁甲。'],
    ],
  },
  onepiece: {
    english: 'ONE PIECE',
    offer: { name: '海贼王', ...seriesB },
    tabColor: '#76d0ce',
    type: '水',
    tones: ['#083782', '#0083c6', '#28cfc4', '#b0ffdd', '#fff2b0'],
    fur: ['#64cff2', '#4484d8'],
    roster: [
      [25, '蒙奇·D·路飞（常态）', 'SSR', ['权杖'], '草帽一压，伙伴们就知道船长又选好方向了。'],
      [26, '蒙奇·D·路飞（五档）', 'UR', ['权杖', '长剑'], '船长踏上云端，笑着挥出无拘无束的一拳。'],
      [27, '罗罗诺亚·索隆', 'SSR', ['长剑'], '第三把刀咬紧，剑士的眼里只剩对手。'],
      [28, '娜美', 'R', ['星币'], '看得懂变幻的天候，也算得清船上的每一笔账。'],
      [29, '乌索普', 'N', ['长剑'], '手还在抖，弹弓却已经瞄准了目标。'],
      [30, '山治', 'SR', ['星币', '长剑'], '双手留给料理，迎敌只用双脚。'],
      [31, '托尼托尼·乔巴', 'R', ['圣杯'], '有人喊医生时，最先跑来的总是他。'],
      [32, '妮可·罗宾', 'SR', ['星币'], '指尖抚过石刻，让失落的历史重新开口。'],
      [33, '弗兰奇', 'N', ['星币'], '从自己的钢拳到伙伴的船，都是亲手造的。'],
      [34, '布鲁克', 'N', ['圣杯'], '拨响琴弦，把对老朋友的思念唱给大海听。'],
      [35, '甚平', 'R', ['长剑'], '沉肩立定，海浪也成了鱼人空手道的一招。'],
      [36, '特拉法尔加·罗', 'SR', ['圣杯', '长剑'], '手术刀能救人，长刀也能破敌。'],
      [37, '马歇尔·D·蒂奇', 'SR', ['权杖', '星币'], '为夺取力量蛰伏多年，等来称霸的机会。'],
    ],
  },
  naruto: {
    english: 'NARUTO',
    offer: { name: '火影忍者', ...seriesB },
    tabColor: '#f8a261',
    type: '日',
    tones: ['#9d272e', '#ee6635', '#ffac4d', '#ffe19d', '#ffedab'],
    fur: ['#ffbf45', '#e08337'],
    roster: [
      [38, '漩涡鸣人', 'UR', ['权杖', '圣杯'], '想当火影的少年，从没放弃带伙伴回家。'],
      [39, '波风水门', 'SR', ['长剑'], '苦无刚亮，金色闪光已经赶到战场。'],
      [40, '宇智波佐助', 'SSR', ['长剑'], '雷光凝在掌心，一击直取对手。'],
      [41, '宇智波鼬', 'SSR', ['长剑', '圣杯'], '执行最冷酷的任务，心里始终护着弟弟。'],
      [42, '春野樱', 'N', ['圣杯', '长剑'], '为同伴疗伤的手，也能一拳击碎巨石。'],
      [43, '纲手', 'R', ['圣杯', '权杖'], '救治伤员的医者，也是为全村拍板的火影。'],
      [44, '旗木卡卡西', 'SR', ['长剑'], '护额掀起，下一招便看穿了对手的破绽。'],
      [45, '日向雏田', 'N', ['圣杯'], '性子再腼腆，也会挡在珍视的人身前。'],
      [46, '奈良鹿丸', 'N', ['星币'], '手里还捏着一枚棋子，心里已走完了整盘棋。'],
      [47, '大蛇丸', 'R', ['星币'], '为破解生命的秘密，连禁术也要研究到底。'],
      [48, '我爱罗', 'R', ['权杖'], '如今他以风影的身份，带领村子迎向风沙。'],
      [49, '自来也', 'SR', ['长剑', '圣杯'], '游历四方的忍者，放下苦无便提笔写小说。'],
    ],
  },
  jojo: {
    english: 'JOJO\'S BIZARRE ADVENTURE',
    offer: { name: 'JOJO', ...seriesA },
    tabColor: '#c4abf2',
    type: '月',
    tones: ['#16114e', '#392381', '#8744cd', '#fd9eff', '#accfff'],
    fur: ['#a395ef', '#6953ba'],
    roster: [
      [50, '乔纳森·乔斯达', 'N', ['长剑'], '握紧波纹之拳，堂堂正正迎战强敌。'],
      [51, '乔瑟夫·乔斯达', 'SR', ['星币'], '连对手的下一句话，也在他的算计之中。'],
      [52, '空条承太郎', 'UR', ['长剑'], '帽檐往下一压，接着就是一阵快拳。'],
      [53, '迪奥·布兰度', 'SSR', ['权杖'], '他要所有人都臣服于自己的意志。'],
      [54, '花京院典明', 'N', ['星币'], '悄悄布好结界，等敌人自己暴露秘密。'],
      [55, '伊奇', 'N', ['星币'], '认准咖啡口香糖，也懂得用沙子骗过对手。'],
      [56, '东方仗助', 'R', ['圣杯'], '握拳击碎障碍，摊开手又能修好破碎的心。'],
      [57, '岸边露伴', 'R', ['圣杯'], '提起画笔，再离奇的见闻都能画进漫画。'],
      [58, '吉良吉影', 'SR', ['星币'], '为了维持平静的日常，连每个细节都要算准。'],
      [59, '乔鲁诺·乔巴拿', 'SSR', ['权杖', '圣杯'], '要改变整个组织，也能在掌心唤醒生命。'],
      [60, '布鲁诺·布加拉提', 'R', ['权杖'], '拉开一道出口，带着整支小队走出困局。'],
      [61, '空条徐伦', 'SR', ['权杖'], '再牢固的囚笼，也困不住她挣脱束缚的决心。'],
    ],
  },
}

export const packs = portraitSeries.map(({ id, label, cards: art }) => {
  const { roster, ...print } = editions[id]
  const portrait = (name: string) => {
    const match = art.find((item) => item.name === name)
    if (!match) throw new Error(label + '缺少已采纳卡面 ' + name)
    return match
  }
  const entries = roster.map(([id, name, rank, traits, story, tags]) => ({
    id, serial: String(id).padStart(3, '0'), name, rank, traits, story, ...(tags && { tags }), portrait: portrait(name),
  }))
  return { ...print, id, name: label, entries }
})

export const cards = packs.flatMap((pack, set) => pack.entries.map((entry) => ({ ...entry, set, pack })))
export type Card = (typeof cards)[number]

// A preview may change the foil and suits, but always prints the matching character.
const byPortrait = new Map(cards.map(card => [card.portrait, card]))
export function printedCard(portrait: Card['portrait']): Card {
  const card = byPortrait.get(portrait)
  if (!card) throw new Error('未登记的角色立绘 ' + portrait.name)
  return card
}
