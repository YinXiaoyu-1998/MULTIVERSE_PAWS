import type { PortraitPixels } from './portraitPixels'
import { drawV, drawJohnny, drawJudy } from './cyberpunk2077'
import { drawJackie, drawTakemura } from './partners'
import { drawPanam } from './badlands'
import { drawRogue, drawAlt, drawEvelyn } from './legends'
import { drawSmasher, drawSongbird, drawReed } from './phantom'
import { drawWolverine } from './marvelClaws'
import { drawSpider } from './marvelWeb'
import { drawIronMan } from './marvelIronMan'
import { drawCap, drawThor } from './marvelArmor'
import { drawHulk } from './marvelHulk'
import { drawMagneto } from './marvelMagneto'
import { drawDoom } from './marvelDoom'
import { drawDaredevil, drawPunisher, drawDeadpool } from './marvelStreet'
import { drawVenom } from './marvelVenom'

type Portrait = {
  name: string
  species: '猫' | '狗'
  breed: string
  reason: string
  sources?: readonly { file: string; page: string }[]
  gesture: string
  draw: (pixels: PortraitPixels, action: string, frame: number) => void
}

function card(portrait: Portrait, idle: number, signature: number, peak: number, signatureFps = 12) {
  return {
    ...portrait,
    timing: {
      idle: { frames: idle, still: 0, fps: 12 },
      signature: { frames: signature, still: peak, fps: signatureFps },
    },
  }
}

export type StudyCard = ReturnType<typeof card>

// Breed and rationale describe the adaptation shown here, independent of the frame fitting.
export const cyberpunkPortraits: readonly StudyCard[] = [
  card(
    {
      name: '杰克·威尔斯',
      species: '狗',
      breed: '拳师犬',
      reason: '宽嘴一笑就显得亲切，厚实的前爪也适合杰克热情碰拳。',
      gesture: '碰拳大笑',
      draw: drawJackie,
    },
    44,
    30,
    11,
  ),
  card(
    {
      name: '帕南·帕尔默',
      species: '狗',
      breed: '德国牧羊犬',
      reason: '领路时竖耳听着身后动静，像帕南时刻牵挂着车队。',
      gesture: '压弯疾驰',
      draw: drawPanam,
    },
    50,
    36,
    15,
  ),
  card(
    {
      name: '竹村五郎',
      species: '狗',
      breed: '秋田犬',
      reason: '厚实的颊毛托着严肃的眉眼，衬出竹村身为保镖的克制。',
      gesture: '挑面慢吸',
      draw: drawTakemura,
    },
    54,
    46,
    16,
  ),
  card(
    {
      name: '罗格·阿曼迪亚斯',
      species: '猫',
      breed: '俄罗斯蓝猫',
      reason: '银灰短毛衬出冷静的绿眼，像罗格谈价时打量对手的神情。',
      gesture: '掷币定价',
      draw: drawRogue,
    },
    54,
    36,
    15,
  ),
  card(
    {
      name: '奥特·坎宁安',
      species: '猫',
      breed: '缅因猫',
      reason: '长鬃和耳簇一同扬起，让奥特接入数据墙的瞬间清晰可见。',
      gesture: '潜入矩阵',
      draw: drawAlt,
    },
    47,
    31,
    17,
  ),
  card(
    {
      name: '艾芙琳·帕克',
      species: '猫',
      breed: '英国短毛猫',
      reason: '圆脸短吻让笑容显得亲近，藏得住艾芙琳谈判时的心思。',
      gesture: '眨眼邀约',
      draw: drawEvelyn,
    },
    58,
    40,
    22,
  ),
  card(
    {
      name: '亚当·重锤',
      species: '狗',
      breed: '英国斗牛犬',
      reason: '宽颌贴合重锤的机械面甲，张口咆哮时更有压迫感。',
      gesture: '裂颚咆哮',
      draw: drawSmasher,
    },
    42,
    29,
    12,
  ),
  card(
    {
      name: '宋昭美',
      species: '猫',
      breed: '土耳其安哥拉猫',
      reason: '轻盈的长毛随风扬起，呼应宋昭美渴望自由的心情。',
      gesture: '目送飞鸟',
      draw: drawSongbird,
    },
    60,
    46,
    25,
  ),
  card(
    {
      name: '所罗门·李德',
      species: '狗',
      breed: '杜宾犬',
      reason: '长吻和警觉的耳形，衬出李德潜伏时不动声色的戒备。',
      gesture: '侧耳听令',
      draw: drawReed,
    },
    49,
    35,
    17,
  ),
  card(
    {
      name: '女 V',
      species: '猫',
      breed: '东方短毛猫',
      reason: '大耳先转，尖脸随后探出衣领，正合 V 敏锐的街头直觉。',
      gesture: '循声回眸',
      draw: drawV,
    },
    52,
    28,
    11,
  ),
  card(
    {
      name: '强尼·银手',
      species: '狗',
      breed: '阿富汗猎犬',
      reason: '垂耳长毛像摇滚乐手的披发，衬出强尼散漫不羁的劲头。',
      gesture: '放低墨镜',
      draw: drawJohnny,
    },
    45,
    32,
    16,
  ),
  card(
    {
      name: '朱迪·阿尔瓦雷兹',
      species: '猫',
      breed: '美国短毛猫',
      reason: '圆润的眼廓让朱迪追踪超梦波形时的细微眼神更清楚。',
      gesture: '倒带追踪',
      draw: drawJudy,
    },
    48,
    34,
    21,
  ),
]

// User-supplied 漫威漫画.zip. Each path is relative to the archive root.
export const marvelPortraits: readonly StudyCard[] = [
  card(
    {
      name: '金刚狼',
      species: '猫',
      breed: '西伯利亚猫',
      reason: '宽颊蓬毛托住尖耳面罩，压低眉眼时更显罗根的凶悍。',
      gesture: '亮爪扑击',
      draw: drawWolverine,
      sources: [
        {
          file: '漫威漫画/金刚狼/references/e625a6a86691d1e5a13c5f06c74ff1a22d0a6f6f6bd62ab1685bd8aacdd615fb.webp',
          page: 'https://www.marvel.com/articles/comics/wolverine-logan-james-howlett-every-costume-list',
        },
      ],
    },
    46,
    62,
    24,
    24,
  ),
  card(
    {
      name: '蜘蛛侠',
      species: '猫',
      breed: '孟加拉猫',
      reason: '修长前肢和灵巧腕爪，让倒挂中的彼得也能准确射丝。',
      gesture: '倒挂射丝',
      draw: drawSpider,
      sources: [
        {
          file: '漫威漫画/蜘蛛侠/references/a94bcd0c2e417c5fe41b3900561d41915eb7e651f61e07a55215a575d51c8aca.webp',
          page: 'https://www.marvel.com/characters/spider-man-peter-parker/in-comics/profile',
        },
      ],
    },
    53,
    76,
    32,
    24,
  ),
  card(
    {
      name: '钢铁侠',
      species: '猫',
      breed: '暹罗猫',
      reason: '短吻和宽颊定下面甲的轮廓，开面时露出托尼的蓝眼和笑意。',
      gesture: '掀甲一笑',
      draw: drawIronMan,
      sources: [
        {
          file: '漫威漫画/钢铁侠/references/ed384c34715163b9995c386a38a3d83bad4023b9b52b540439696a8a1bbbd275.webp',
          page: 'https://www.marvel.com/characters/iron-man-tony-stark/in-comics',
        },
      ],
    },
    41,
    80,
    40,
    24,
  ),
  card(
    {
      name: '美国队长',
      species: '狗',
      breed: '拉布拉多寻回犬',
      reason: '宽鼻梁和温和的垂耳，让举盾护人的队长多一分亲近。',
      gesture: '连挡四发',
      draw: drawCap,
      sources: [
        {
          file: '漫威漫画/美国队长/references/712e2c900aa4514f046b26e3ac322ee2a269394f5a326745a0788cac1b298584.webp',
          page: 'https://www.marvel.com/characters/captain-america-steve-rogers/in-comics',
        },
      ],
    },
    47,
    88,
    42,
    24,
  ),
  card(
    {
      name: '雷神',
      species: '狗',
      breed: '金毛寻回犬',
      reason: '耳边长毛随挥锤扬起，映着电光显出索尔冲锋时的豪气。',
      gesture: '挥锤引雷',
      draw: drawThor,
      sources: [
        {
          file: '漫威漫画/雷神/references/ee08897d1e896531f9184726f5dca736bab46aaf472e0130254e3de3e9bd2f9b.jpg',
          page: 'https://www.marvel.com/comics/issue/44198/thor_god_of_thunder_2012_1',
        },
      ],
    },
    53,
    70,
    34,
    24,
  ),
  card(
    {
      name: '浩克',
      species: '狗',
      breed: '卡斯罗犬',
      reason: '厚颈连着宽肩，短吻咬紧时能看出浩克砸地前的蓄力。',
      gesture: '怒拳砸地',
      draw: drawHulk,
      sources: [
        {
          file: '漫威漫画/浩克/references/be3750dea9524412bfbc87607474b876fd8b1142eda67e8012d37f3b5b8e6284.webp',
          page: 'https://www.marvel.com/characters/hulk-bruce-banner/in-comics',
        },
      ],
    },
    45,
    68,
    30,
    24,
  ),
  card(
    {
      name: '夜魔侠',
      species: '狗',
      breed: '杜宾犬',
      reason: '高竖的耳尖先转向声源，长吻随后领着夜魔侠挥棍。',
      gesture: '听声甩棍',
      draw: drawDaredevil,
      sources: [
        {
          file: '漫威漫画/夜魔侠/references/4e3b484856c4b57a2a0841b6841d6290f6915505c6811b7d379e6b3ba24b553c.jpg',
          page: 'https://www.marvel.com/comics/issue/36508/daredevil-2011-1',
        },
      ],
    },
    26,
    68,
    28,
    24,
  ),
  card(
    {
      name: '惩罚者',
      species: '狗',
      breed: '罗威纳犬',
      reason: '深色宽额压着一双警觉的眼睛，衬出弗兰克的沉默戒备。',
      gesture: '双枪连射',
      draw: drawPunisher,
      sources: [
        {
          file: '漫威漫画/惩罚者/references/416ad2e1e80bb8f8146080db47472f31b5214070cadd5d25299ad3c9293b2c14.jpg',
          page: 'https://mikezeck.com/marvel-comics-3/punisher',
        },
      ],
    },
    31,
    76,
    38,
    24,
  ),
  card(
    {
      name: '死侍',
      species: '猫',
      breed: '德文卷毛猫',
      reason: '外张的大耳和短小的口鼻，让死侍歪头卖乖时格外俏皮。',
      gesture: '歪头比心',
      draw: drawDeadpool,
      sources: [
        {
          file: '漫威漫画/死侍/references/b6558dde391fc70643bb8adde0146e65172ce2448f11805911a15ebec8988ded.webp',
          page: 'https://www.marvel.com/characters/deadpool-wade-wilson/in-comics/profile',
        },
      ],
    },
    29,
    72,
    36,
    24,
  ),
  card(
    {
      name: '毒液',
      species: '狗',
      breed: '牛头梗犬',
      reason: '弧形鼻梁一直延到吻端，给毒液咧开的尖牙留出长弧线。',
      gesture: '裂颚卷舌',
      draw: drawVenom,
      sources: [
        {
          file: '漫威漫画/毒液/references/c0f57350269c8bd5af7bbe98cb04e6ecab2e64218bce88cf765e1b298e6dc16e.jpg',
          page: 'https://www.marvel.com/comics/issue/23477/venom-lethal-protector-1993-1',
        },
        {
          file: '漫威漫画/毒液/references/c83380045b92d53b80995ec42d9a4c8be7633d7231c08c6be775b8b0ed676dbc.webp',
          page: 'https://www.marvel.com/characters/venom-eddie-brock',
        },
      ],
    },
    50,
    80,
    32,
    24,
  ),
  card(
    {
      name: '万磁王',
      species: '猫',
      breed: '挪威森林猫',
      reason: '厚实颈毛托起头盔，抬爪时仍能看出万磁王从容的威势。',
      gesture: '磁悬废铁',
      draw: drawMagneto,
      sources: [
        {
          file: '漫威漫画/万磁王/references/d0b08e26c80f50c7f825cb8b5f2d2492af6402622840d2e48cf8dc56d32205da.jpg',
          page: 'https://en.wikipedia.org/wiki/File:Magneto_(Marvel_Comics_character).jpg',
        },
      ],
    },
    48,
    78,
    34,
    24,
  ),
  card(
    {
      name: '末日博士',
      species: '猫',
      breed: '俄罗斯蓝猫',
      reason: '铁面顺着猫的短吻收拢，露出的琥珀色眼睛透出君主的冷峻。',
      gesture: '掌心幽焰',
      draw: drawDoom,
      sources: [
        {
          file: '漫威漫画/末日博士/references/0bef10ecc416f935423bec7224302d1916e5b60fc0f07af40ee7797b3a58f383.webp',
          page: 'https://www.marvel.com/articles/comics/exclusive-the-first-look-inside-doctor-doom-1',
        },
        {
          file: '漫威漫画/末日博士/references/bf3671c6ce072e9cbaf693184392670572d25a33d066854ff1b03e8359e182c0.jpg',
          page: 'https://www.marvel.com/comics/issue/78642/doctor_doom_2019_1',
        },
      ],
    },
    53,
    92,
    46,
    24,
  ),
]

export const portraitSeries = [
  { id: 'cyberpunk', label: '赛博朋克 2077', cards: cyberpunkPortraits },
  { id: 'marvel', label: '漫威漫画', cards: marvelPortraits },
] as const

export const portraits: readonly StudyCard[] = portraitSeries.flatMap(({ cards }) => cards)
