import { shikamaru, orochimaru } from './ninjaShadow'
import { kakashi, hinata } from './ninjaLeaf'
import { gaara, jiraiya } from './ninjaSand'
import { layers } from './ninjaBrush'
import { naruto, minato } from './ninjaFlash'
import { sasuke, itachi } from './ninjaUchiha'
import { sakura, tsunade } from './ninjaStrength'

export const ninjaStudies = [
  {
    name:'漩涡鸣人', species:'狗', breed:'柴犬',
    reason:'赤毛两侧的白颊托起三道纹，咧开嘴便露出好胜的笑。',
    gesture:'翻掌螺旋丸', ...layers(naruto), idle:41, signature:55, peak:23,
    beats:'第 4 帧看掌心，11 帧后坐，21–27 帧托住旋丸，腕先落再收肩。',
    ref:'6b046b232bcb',
  },
  {
    name:'波风水门', species:'狗', breed:'苏格兰牧羊犬',
    reason:'长鼻梁引出沉着的侧影，颈边长毛随白披风向后扬。',
    gesture:'飞雷神亮刃', ...layers(minato), idle:42, signature:48, peak:19,
    beats:'第 9 帧眯眼，14 帧向前闪身，17–23 帧稳住苦无，披风最后落下。',
    ref:'c4c6fdff86c3',
  },
  {
    name:'宇智波佐助', species:'猫', breed:'俄罗斯蓝猫',
    reason:'楔形脸压低后眼角越发锋利，蓝灰短毛映出掌中电光。',
    gesture:'俯身千鸟', ...layers(sasuke), idle:40, signature:46, peak:19,
    beats:'第 7 帧撤肩，15 帧探身，18–22 帧掌心聚雷，电弧先于发梢收尽。',
    ref:'3131743bf53e',
  },
  {
    name:'宇智波鼬', species:'猫', breed:'孟买猫',
    reason:'乌亮的短毛隐进高领，平静的圆眼只在鸦群掠过时睁大。',
    gesture:'睁眼放鸦', ...layers(itachi), idle:40, signature:54, peak:23,
    beats:'第 9–12 帧闭眼，19 帧抬颏，21–28 帧衣领停住，乌鸦振翅飞离。',
    ref:'44229873b317',
  },
  {
    name:'春野樱', species:'猫', breed:'日本短尾猫',
    reason:'玲珑的尖脸衬出明亮绿眼，前爪挥出时短毛贴紧肩头。',
    gesture:'蓄力怪力拳', ...layers(sakura), idle:36, signature:45, peak:18,
    beats:'第 10 帧肩向后蓄力，17–20 帧拳锋停在近景，24 帧发尾甩回。',
    ref:'c1d31582a068',
  },
  {
    name:'纲手', species:'狗', breed:'秋田犬',
    reason:'宽额给菱形印留出位置，厚实的肩背和大爪压得住场面。',
    gesture:'拍案定夺', ...layers(tsunade), idle:41, signature:56, peak:25,
    beats:'第 16 帧抬头，22–32 帧落爪压桌，25 帧碎屑弹起，收爪后再抬头。',
    ref:'3f5d42b379fe',
  },
  {
    name:'旗木卡卡西', species:'狗', breed:'西伯利亚雪橇犬',
    reason:'银灰立耳呼应向后飞起的发束，眉骨压住面罩上的独眼。',
    gesture:'掀额亮眼', ...layers(kakashi), idle:40, signature:63, peak:30,
    beats:'第 14 帧触到斜护额，23–36 帧举稳，27 帧红眼全开，48 帧松爪。',
    ref:'c504c64b7318',
  },
  {
    name:'日向雏田', species:'猫', breed:'布偶猫',
    reason:'浅面色和圆眼保留柔和神态，颈边长毛衬出推出的掌心。',
    gesture:'白眼柔拳', ...layers(hinata), idle:44, signature:53, peak:23,
    beats:'第 8 帧敛目，13 帧看向前方，22–27 帧推出柔掌，发梢稍后垂落。',
    ref:'0a8b8be1da66',
  },
  {
    name:'奈良鹿丸', species:'猫', breed:'阿比西尼亚猫',
    reason:'棕红窄脸斜靠一只前爪，半垂的杏眼悄悄看向下一步棋。',
    gesture:'托腮落子', ...layers(shikamaru), idle:44, signature:59, peak:34,
    beats:'第 11 帧险些睡着，17 帧抬眼，25 帧提子，32–39 帧按稳王将。',
    ref:'4bf641f69ad3',
  },
  {
    name:'大蛇丸', species:'狗', breed:'俄罗斯猎狼犬',
    reason:'窄长的吻部向前探出，垂耳藏在直发下露出一线金瞳。',
    gesture:'探颈吐信', ...layers(orochimaru), idle:46, signature:58, peak:29,
    beats:'第 10 帧稍撤，16 帧探舌，26–30 帧舌尖垂到领边，40 帧再试探一次。',
    ref:'b9ba88705425',
  },
  {
    name:'我爱罗', species:'猫', breed:'英国短毛猫',
    reason:'圆脸衬出深眼圈下的浅绿双眼，收紧的前爪适合抱臂守候。',
    gesture:'抱臂起砂', ...layers(gaara), idle:46, signature:57, peak:29,
    beats:'第 7 帧侧目，17 帧收紧双臂，27–31 帧砂浪护住身侧，53 帧落定。',
    ref:'5fba824f4680',
  },
  {
    name:'自来也', species:'狗', breed:'大白熊犬',
    reason:'垂耳和厚颈毛融进满头白发，阔嘴笑开时两颊一起抬高。',
    gesture:'竖爪大笑', ...layers(jiraiya), idle:44, signature:57, peak:19,
    beats:'第 15 帧并起两趾，17–22 帧仰头笑开，33 帧再笑一声后收爪。',
    ref:'18fc5fe4a7d1',
  },
] as const
