import type { PortraitPixels } from './portraitPixels'
import { drawV, drawJohnny, drawJudy } from './cyberpunk2077'
import { drawJackie, drawTakemura } from './partners'
import { drawPanam } from './badlands'
import { drawRogue, drawAlt, drawEvelyn } from './legends'
import { drawSmasher, drawSongbird, drawReed } from './phantom'

type Portrait = {
  name: string
  species: '猫' | '狗'
  breed: string
  reason: string
  gesture: string
  draw: (pixels: PortraitPixels, action: string, frame: number) => void
}

function card(portrait: Portrait, idle: number, signature: number, peak: number) {
  return {
    ...portrait,
    timing: {
      frameMs: 1000 / 12,
      idle: { frames: idle, still: 0 },
      signature: { frames: signature, still: peak },
    },
  }
}

export type StudyCard = ReturnType<typeof card>

// Breed and rationale describe the adaptation shown here, independent of the frame fitting.
export const portraits: readonly StudyCard[] = [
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
