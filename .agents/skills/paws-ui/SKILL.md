---
name: paws-ui
description: 运行 MULTIVERSE PAWS 组件库，打开某个效果、看全部包装或指定卡包，单独试玩撕包、揭牌、卡册等交互。游戏内商店和玩家进度用 paws-game。
---

# 运行组件库

按[本地 UI 手测](../local-ui-test/SKILL.md)启动或复用服务，默认运行 `node .agents/skills/local-ui-test/scripts/check.mjs auto '#binder'`。按请求替换最后一个参数，保留引号。组件名称和锚点以 `src/examples.tsx` 的 `sections` 和 `links` 为准。

| 请求 | 参数 |
| --- | --- |
| 卡册、卡堆、揭牌、卡背 | `#binder`、`#stack`、`#reveal`、`#back` |
| 全部包装、货架 | `#shelf` |
| 桌上卡包盒、50 款模拟库存 | `/ui.html?view=box#pack`，复用现有包装，编号区分样本 |
| 撕包、试撕某一款 | `#pack` 或 `/ui.html?pack=premium-cup#pack` |
| 封面、图鉴、卡面、卡框、控件 | `#covers`、`#catalog`、`#profiles`、`#frame`、`#controls` |
| 平铺卡面 | `/ui.html?view=grid#profiles` |
| 单看角色、指定系列或角色全名 | `#portrait` 或 `/ui.html?series=naruto&card=旗木卡卡西#portrait`，可省略 `card` |

用 `node --import tsx --input-type=module -e "import { specials } from './src/packCatalog.ts'; console.table(specials.map(({ id, name }) => ({ id, name })))"` 核对包装 ID。系列与角色全名查 `src/art/portraits.ts` 的 `portraitSeries` 和对应作品数据。

在 Codex 内置浏览器核对选中组件和指定样本，停在可操作状态。只打开示例，不代撕、不触碰游戏存档。用户说「开商店」时走[运行游戏](../paws-game/SKILL.md)。
