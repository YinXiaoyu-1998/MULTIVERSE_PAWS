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
import { oceanStudies } from './ocean'
import { ninjaStudies } from './ninja'
import { bizarreStudies } from './bizarre'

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

// Reference files in the three user-provided archives. Only provenance, never the images, ships here.
const references: Record<string, NonNullable<Portrait['sources']>> = {
  '蒙奇·D·路飞（常态）': [
    {
      file: '海贼王/蒙奇·D·路飞（常态）/references/f81b9841a12b9d8f0ba8237f04e7981b19243ecdd66d8efe8c4529881f14e31a.webp',
      page: 'https://one-piece.com/character/luffy/index.html',
    },
    {
      file: '海贼王/蒙奇·D·路飞（常态）/references/1f1495e1c7c3f1b4ce033677431bd98e8350fa21c64f45e40d493ccc3f992cd4.jpg',
      page: 'https://one-piece.com/character/luffy/index.html',
    },
  ],
  '蒙奇·D·路飞（五档）': [
    {
      file: '海贼王/蒙奇·D·路飞（五档）/references/8a53c06456ba246d0332bbe728fd484c07b9f4433f6c88d8ea588e1e7175625f.webp',
      page: 'https://tamashiiweb.com/topics/detail/tn_blog_121.html',
    },
    {
      file: '海贼王/蒙奇·D·路飞（五档）/references/27adc736951dbdd734bbdd3ef39334d9f032cc4ea2d65e3b1f5f828ffcffe25a.webp',
      page: 'https://tamashiiweb.com/topics/detail/tn_blog_121.html',
    },
  ],
  '罗罗诺亚·索隆': [
    {
      file: '海贼王/罗罗诺亚·索隆/references/31738c98a4b17c92795c3fb5c02fa8381151c0976f185a62ea7de5b166f63f94.webp',
      page: 'https://one-piece.com/character/zoro/index.html',
    },
    {
      file: '海贼王/罗罗诺亚·索隆/references/5be23eeda52077364d05f189e58dc706ee2bfa0e713d28721b15e8d79afacf2f.jpg',
      page: 'https://one-piece.com/character/zoro/index.html',
    },
  ],
  '娜美': [
    {
      file: '海贼王/娜美/references/4b73d2104a151e1851ae4531a2dcda368c57fd7c37f243b43c3736232de4a4d4.webp',
      page: 'https://one-piece.com/character/nami/index.html',
    },
    {
      file: '海贼王/娜美/references/a599001b93f2ecd1db7891c1947efe76787b704ff07ececbdec4498986943ee0.jpg',
      page: 'https://one-piece.com/character/nami/index.html',
    },
  ],
  '乌索普': [
    {
      file: '海贼王/乌索普/references/56917a94910a39ef521988f6b69ede703146f4a40f2ae952159c8eab3bd2a313.webp',
      page: 'https://one-piece.com/character/usopp/index.html',
    },
    {
      file: '海贼王/乌索普/references/1c9815869b98495bf59a505c7c3ed77a4604df18b839a8f9325cf3f0dd4c8b37.jpg',
      page: 'https://one-piece.com/character/usopp/index.html',
    },
  ],
  '山治': [
    {
      file: '海贼王/山治/references/e2f80d796765ee1776c9f388d21c19bbfba5db55cfb91764d1f1bdccf34a7a32.webp',
      page: 'https://one-piece.com/character/sanji/index.html',
    },
    {
      file: '海贼王/山治/references/1fc061c3e1e7e038151e03e283ab957fc4eccf64ca317884c294be95b5d5e7cf.jpg',
      page: 'https://one-piece.com/character/sanji/index.html',
    },
  ],
  '托尼托尼·乔巴': [
    {
      file: '海贼王/托尼托尼·乔巴/references/919c433e6665f1792a0a9ba51613a56f4108a047189afd8dc5aafe6dc3772d26.webp',
      page: 'https://one-piece.com/character/chopper/index.html',
    },
    {
      file: '海贼王/托尼托尼·乔巴/references/925330f1659c52641107f3d0042b43505e0ecbba1b530f643c86a71749a8b4fe.jpg',
      page: 'https://one-piece.com/character/chopper/index.html',
    },
  ],
  '妮可·罗宾': [
    {
      file: '海贼王/妮可·罗宾/references/dd76bc5278024049f3d66f273eafe0780ebb64425b44768e6bc2f70a4493f95c.webp',
      page: 'https://one-piece.com/character/robin/index.html',
    },
    {
      file: '海贼王/妮可·罗宾/references/ad0b52c5c3c95b4981f86c9263a63f4fb5174c32dd9fbfba1cca106423d01372.jpg',
      page: 'https://one-piece.com/character/robin/index.html',
    },
    {
      file: '海贼王/妮可·罗宾/references/8a006e44b32e9de3a966c337cf9c76a5d292037e845410e25a206a04970b990e.jpg',
      page: 'https://one-piece.com/figure/80877/index.html',
    },
  ],
  '弗兰奇': [
    {
      file: '海贼王/弗兰奇/references/e26e8e9ad195f96441535e6c07de79ddf2a36a136b7b09a7491357b1c9aaad2e.webp',
      page: 'https://one-piece.com/character/franky/index.html',
    },
    {
      file: '海贼王/弗兰奇/references/a35a102c868fc6493296e798b4a95f0ae14283f0a9ebac29d7e0725b533f57b6.jpg',
      page: 'https://one-piece.com/character/franky/index.html',
    },
  ],
  '布鲁克': [
    {
      file: '海贼王/布鲁克/references/ed40e732aa63e446febbee6847f5aa1cf8298ed124191b080bb8888ae01d1845.webp',
      page: 'https://one-piece.com/character/brook/index.html',
    },
    {
      file: '海贼王/布鲁克/references/e80b525cd91d369abf8aebb74d9e740de36527c4d8a2eeff9013fafdec402ce4.jpg',
      page: 'https://one-piece.com/character/brook/index.html',
    },
  ],
  '甚平': [
    {
      file: '海贼王/甚平/references/99dd09a8b5976cf4da9e52e1ff13f4d85dccbe55bcb0698b99af5e2707ccc36b.webp',
      page: 'https://one-piece.com/character/Jinbe/index.html',
    },
    {
      file: '海贼王/甚平/references/befe8027ec09a455324cb873c2b5c86f7dd2bcc28444bb5cfa2833bc5e6b8b32.jpg',
      page: 'https://one-piece.com/character/Jinbe/index.html',
    },
  ],
  '特拉法尔加·罗': [
    {
      file: '海贼王/特拉法尔加·罗/references/f867f4b5f8f3520b234c6bb2fd80a96e1ae678b90bb9c854e7ee546ad76f275c.png',
      page: 'https://one-piece.com/character/law/index.html',
    },
    {
      file: '海贼王/特拉法尔加·罗/references/0d6bd29200e91fbfd33c672bffc7208426d21486a1a05451f168148633ae4380.jpg',
      page: 'https://one-piece.com/character/law/index.html',
    },
  ],
  '马歇尔·D·蒂奇': [
    {
      file: '海贼王/马歇尔·D·蒂奇/references/82f2ae512dce740c4053089f2c3033bd4aa1aa0010b7dbb648e52ab9574771ef.png',
      page: 'https://one-piece.com/character/Marshall_D_Teech/index.html',
    },
    {
      file: '海贼王/马歇尔·D·蒂奇/references/fdbed9504dbe50a09a17616deb6a485c0a2d027a0298c259a6311067cdc132f7.png',
      page: 'https://one-piece.com/character/Marshall_D_Teech/index.html',
    },
  ],
  '漩涡鸣人': [
    {
      file: '火影忍者/漩涡鸣人/references/6b046b232bcbed5dc62e11c56f5a864bb1310635141174bcc5c3219c87f62cc0.png',
      page: 'https://www.tv-tokyo.co.jp/contents/naruto/chara.html',
    },
  ],
  '波风水门': [
    {
      file: '火影忍者/波风水门/references/c4c6fdff86c335de62074a291cc4ec21c8766a7604bb527eb6d5ff82ba8cedd7.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara055',
    },
  ],
  '宇智波佐助': [
    {
      file: '火影忍者/宇智波佐助/references/3131743bf53e4865e66d59d0d23b0f26e9bf43071bebd679f2dc201b2fb25319.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara009',
    },
  ],
  '宇智波鼬': [
    {
      file: '火影忍者/宇智波鼬/references/44229873b3172e8ca42a48fe40c5b736e2384dfdb1236bd676a6c2729fd2b0f1.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara079',
    },
  ],
  '春野樱': [
    {
      file: '火影忍者/春野樱/references/c1d31582a0683dbdc362286c4b0bc396fc3c7173e5b119345953949f5b6d7a39.png',
      page: 'https://www.tv-tokyo.co.jp/contents/naruto/chara.html',
    },
  ],
  '纲手': [
    {
      file: '火影忍者/纲手/references/3f5d42b379feb93fe374d0fb7244ff4088a702aea20a2a988df32fa4df8f8dfc.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara050',
    },
  ],
  '旗木卡卡西': [
    {
      file: '火影忍者/旗木卡卡西/references/c504c64b73181746360196619e7438b84bf3b9f96868fee0b65c4408cda31ac1.png',
      page: 'https://www.tv-tokyo.co.jp/contents/naruto/chara.html',
    },
  ],
  '日向雏田': [
    {
      file: '火影忍者/日向雏田/references/0a8b8be1da66c47f586ee87bc099b52643868b480f43251ae586d93c7fc5df71.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara038',
    },
  ],
  '奈良鹿丸': [
    {
      file: '火影忍者/奈良鹿丸/references/4bf641f69ad33fcc28c6f180ed11a3ba5d04511c27bcd93f6407a1082f52da8a.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara034',
    },
  ],
  '大蛇丸': [
    {
      file: '火影忍者/大蛇丸/references/b9ba88705425d8154daf0493fc90c3310bb9f5bb547fb86edf454a409a0ac159.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara116',
    },
  ],
  '我爱罗': [
    {
      file: '火影忍者/我爱罗/references/5fba824f468011bb4c411c1178e9334dcbf3a61e2413441ecc37a7a6af601af0.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara061',
    },
  ],
  '自来也': [
    {
      file: '火影忍者/自来也/references/18fc5fe4a7d183773cd08ef62018996db0040ff6af9477b258d685d091668467.png',
      page: 'https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara049',
    },
  ],
  '乔纳森·乔斯达': [
    {
      file: 'JOJO的奇妙冒险/乔纳森·乔斯达/references/1a28a08bf8e8e69f13eff3f55f39ed0cfafdcd9539082afc3ead1c29886d16ba.png',
      page: 'https://jojo-portal.com/anime/pb-bt/character/pb/01/',
    },
  ],
  '乔瑟夫·乔斯达': [
    {
      file: 'JOJO的奇妙冒险/乔瑟夫·乔斯达/references/1fe50e93496777e259ddf2c064673d2c923b5d863c080c6be980a0fa4e07fef1.png',
      page: 'https://jojo-portal.com/anime/pb-bt/character/bt/01/',
    },
  ],
  '空条承太郎': [
    {
      file: 'JOJO的奇妙冒险/空条承太郎/references/5da319c6d68ea71406ea6e1f485bb4c9a730df0464d826501a2d3016f942ea1b.png',
      page: 'https://jojo-portal.com/anime/sc/character/01/',
    },
  ],
  '迪奥·布兰度': [
    {
      file: 'JOJO的奇妙冒险/迪奥·布兰度/references/16a0485dc825572de7fcdbd289b976728ed052a85cc1ea2f354a233209e18d5c.png',
      page: 'https://jojo-portal.com/anime/sc/character/07/',
    },
  ],
  '花京院典明': [
    {
      file: 'JOJO的奇妙冒险/花京院典明/references/81f9fc1ed6abdb83442392054f928486d4cdb79a9ba72819a90466d99776ee4f.png',
      page: 'https://jojo-portal.com/anime/sc/character/02/',
    },
  ],
  '伊奇': [
    {
      file: 'JOJO的奇妙冒险/伊奇/references/01109acda0dc49e649503de26824ce889f60fd1c5a2113d851f9aa15c121b9d1.png',
      page: 'https://jojo-portal.com/anime/sc/character/06/',
    },
  ],
  '东方仗助': [
    {
      file: 'JOJO的奇妙冒险/东方仗助/references/0e19a225a74326b07a19deb73a62c3f53a36df1bf1b1b48fd35aea097855473e.png',
      page: 'https://jojo-portal.com/anime/du/character/01/',
    },
  ],
  '岸边露伴': [
    {
      file: 'JOJO的奇妙冒险/岸边露伴/references/030a26c2436bfc034d11c4dfa7e00230f84672ee88500d8caac1591d4e7a35ac.png',
      page: 'https://jojo-portal.com/anime/du/character/04/',
    },
  ],
  '吉良吉影': [
    {
      file: 'JOJO的奇妙冒险/吉良吉影/references/812e7bae28e11abf15439ca1d4a1369c4ba0d2e3790bf4a35cb627a45fedc9d9.png',
      page: 'https://jojo-portal.com/anime/du/character/32/',
    },
  ],
  '乔鲁诺·乔巴拿': [
    {
      file: 'JOJO的奇妙冒险/乔鲁诺·乔巴拿/references/342285ba0d61c746a7e9b2bd2df2df73bffffdd625290a0fdbaf4f4c841affc9.png',
      page: 'https://jojo-portal.com/anime/gw/character/01/',
    },
  ],
  '布鲁诺·布加拉提': [
    {
      file: 'JOJO的奇妙冒险/布鲁诺·布加拉提/references/499394c7153c7bed24a31c696726d7b07401a1bcdb0ab6f7d95d428e1dd61efc.png',
      page: 'https://jojo-portal.com/anime/gw/character/02/',
    },
  ],
  '空条徐伦': [
    {
      file: 'JOJO的奇妙冒险/空条徐伦/references/a00b331ace73cd7176034936ff1df2d68d069a4d1f5629ca2caca1e35ee0ec21.png',
      page: 'https://jojo-portal.com/anime/so/character/',
    },
  ],
}

type Drawing = Portrait & { idle: number; signature: number; peak: number }

function animeCard({ name, species, breed, reason, gesture, draw, idle, signature, peak }: Drawing) {
  return card({ name, species, breed, reason, gesture, draw, sources: references[name] }, idle, signature, peak, 24)
}

export const portraitSeries = [
  { id: 'cyberpunk', label: '赛博朋克 2077', cards: cyberpunkPortraits },
  { id: 'marvel', label: '漫威漫画', cards: marvelPortraits },
  { id: 'onepiece', label: '海贼王', cards: oceanStudies.map(animeCard) },
  { id: 'naruto', label: '火影忍者', cards: ninjaStudies.map(animeCard) },
  { id: 'jojo', label: 'JOJO的奇妙冒险', cards: bizarreStudies.map(animeCard) },
] as const

// Every series in this gallery has been accepted for component previews.
export const portraits: readonly StudyCard[] = portraitSeries.flatMap(({ cards }) => cards)
