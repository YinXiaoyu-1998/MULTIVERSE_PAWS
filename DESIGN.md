# 动效与样式指南

游戏和[组件预览](./ui.html)共用 [React 组件](./src/ui/index.ts)和[样式入口](./src/ui/styles.css)。运行 `npm run dev` 后访问 `/ui.html`，可以只看一个动作、重新演示，或切换「减少动态效果」。预览使用独立的几何图案，不需要游戏数据。

## 先选复用单元

| 需要的效果 | 直接使用 | 调用方负责 |
| --- | --- | --- |
| 整包入场、悬浮、扫光、封条卷起、粒子喷泉与下沉 | `PackOpener` | 包装图、选中项、开包后的操作 |
| 单独绘制粒子喷泉 | `ParticleFountain`、`paintFountain`、`fountains` | 主题、独立时钟、已撕开的宽度 |
| 自己控制撕包时间轴 | `paintPack`、`packGeometry` | 画布、素材、进度、时间和逐帧调度 |
| 卡堆偏移、拖动、回弹、飞出、揭牌和末张退出 | `CardStack<T>` | 卡面、卡背、稳定标识、可选的收藏按钮 |
| 单张揭牌 | `CardReveal` | 正反面、揭牌方式和重播用的 `key` |
| 卡纸、边框、镭射反光 | `CardFrame`、`CardBack` | 内容、边框色和是否扫光 |
| 反馈与属性图 | `Pulse`、`Stardust`、`StatRadar` | 触发时机，六个短标签和六个 0–100 的数值 |
| 工具按钮与带进度的主按钮 | `RoundButton`、`ActionButton` | 可读名称、事件、禁用态、可选的进度 |

### 最小接入

在 React 工程中引入 `src/ui`，保留该目录内的相对路径。依赖为 React 和 lucide-react，宿主负责 React DOM 挂载。完整用法见 [examples.tsx](./src/examples.tsx)。

```tsx
import { CardBack, CardFrame, CardStack, PackOpener, fountains } from './ui'
import './ui/styles.css'

const pages = ['序章', '终章']

export function Preview({ finish }: { finish: () => void }) {
  return (
    <CardStack
      items={pages}
      getKey={title => title}
      getLabel={title => title}
      getReveal={title => title === '序章' ? 'fade' : 'foil'}
      renderBack={() => <CardBack>✦</CardBack>}
      renderFront={title => <CardFrame tone="violet" foil={title === '终章'}>{title}</CardFrame>}
      onComplete={finish}
    />
  )
}

export function Envelope({ art, open }: { art: HTMLCanvasElement; open: () => void }) {
  return <PackOpener prints={[{ id: 'letter', label: '信封', front: art, effect: fountains.petals }]} onOpen={open} />
}
```

- 一个序列内保持 `items` 顺序与标识稳定。相同内容出现两次时，给每个位置独立的实例标识。开新一轮或重播时改变组件的 `key`。空数组不渲染控件。
- 正反面放在点按按钮内。独立可操作的控件用 `renderAccessory` 放在卡片旁，避免嵌套按钮。离场结束后 `onDismiss(item, offset)` 提供这次位移，点按时位移为 `undefined`。末张再调用一次 `onComplete`。
- 可选 `sound` 只需提供 `unlock` 和 `play`，见 `MotionSound`。音效、收藏、抽取规则、存储都由宿主决定。只给独占页面的主组件启用 `shortcuts`，防止多个实例同时响应方向键。

## 交互和时序

下表供调试比对。修改阈值以 [gestures.ts](./src/ui/gestures.ts) 为准。揭牌时长、解锁、音效和退场参数由 [motion.ts](./src/ui/motion.ts) 统一提供，配套更新测试和本文。

| 阶段 | 当前行为 |
| --- | --- |
| 点按 | 最大偏移小于 8 CSS 像素。点顶部封条自动撕开，点卡面或主按钮推进一次 |
| 撕包 | 只从顶部封条起手，按住向右拖动。从包身或底部起手，即使经过封条也不响应。进度到 72% 松手成功，快划需至少 22% 且速度达到每秒 1.6 个有效行程。完全撕开会立即接续动画 |
| 自动开包 | 预备 95 ms，封条约 161 ms 卷起。自开始撕开起约 694 ms 交给宿主。已拖开的部分不重复播放 |
| 长拖 | 向任意方向拖到卡宽的 50% 时立即移走，无需等松手。此后拉回或收到取消事件都不重复处理 |
| 较短拖动 | 松手时直线位移达到卡宽的 10.5%，或达到 4.25% 且整段或末段速度至少每秒 1.15 个卡宽。300 px 宽时对应 31.5 px 和 12.75 px |
| 松手 | 从真实拖动位置沿松手方向继续飞出，约 230 ms。短拖或取消约 190 ms 归位。末张滑动仍沿原方向，点按末张约 310 ms 收拢 |
| 渐显 | `fade` 延迟 120 ms，持续 390 ms，约 555 ms 开放点按 |
| 翻转 | `flip` 和 `foil` 延迟 115 ms，持续 590 ms，约 745 ms 开放点按。`foil` 带金色光圈。持续反光由 `CardFrame foil` 独立控制 |

卡面刚出现即可开始拖动。有效滑动松手后立即离场，点按、主按钮和快捷键仍等揭牌完成。离场期间不接收下一次输入。快划还会检查最近 100 ms 内沿松手方向的位移。松手前 45 ms 内停住且偏移不超过 3 px 时，采用最后的移动时间。未到半张卡宽时，拉回起点、取消和丢失指针捕获都不推进。

拖动直接更新外层位移，翻转和正反面显隐交给内层，防止两段动画同时覆盖同一个 transform。拖动区域保持 `touch-action: none`，其他入口保留滚动能力。系统设置或传入 `reduced` 可缩短等待、取消自动飞行与强闪光，保留操作和最终结果。

## 卡堆布局

每包保留一个随机种子。[stackPose](./src/ui/stackPose.ts) 用原始牌序计算每张底牌的偏移与倾角。正面保持端正，背面向不同方向微倾，静止时小于 8°。移牌时只有即将翻开的那张归正，其余卡片保持各自的姿态。收藏、调整窗口和组件重绘不会重新洗牌。卡片的平面倾角上限为 15°，与绕竖轴翻面分开计算。

## 封条与喷泉

- 只有 `.sp-seal` 接收开包输入。它跟随包装的倾斜和悬浮，覆盖上缘到虚线及两端图标。封面、底封和粒子画布不接收指针。有效按下后捕获指针，拖出区域可继续撕。
- 通过 `PackPrint.effect` 选用 `fountains.stars`、`petals`、`bubbles`、`embers` 或 `moons`，也可以传入自定义 `FountainStyle`。每个实例拥有自己的粒子与时钟。配色映射在 `src/Pack.tsx`，共享组件无须知道卡包名称。
- 手动撕开一段后停住，封条进度保持不变，粒子按帧从已撕开的部分持续喷出。开包时短暂加密，包装下沉前停止发射。回弹、切换卡包或卸载会清理循环。减少动态效果时不播放喷泉。
- `/ui.html` 的「撕包 → 半开预览」通过 `previewProgress={0.55}` 固定撕口，禁用开包输入。去掉这一参数即可恢复手动模式。

## 样式和尺寸

- 默认使用浅色背景、深靛文字、白色工具按钮和深色主按钮。卡包或卡堆居中，周边控件留出卷边和滑动空间。装饰光效不接收指针事件。
- [tokens.css](./src/ui/tokens.css) 集中定义 `--sp-font`、`--sp-ink`、`--sp-panel`、`--sp-edge`、`--sp-card-shadow`、`--sp-radius-card`、`--sp-focus` 和各色边框。换肤时可在宿主容器局部覆盖。
- 卡框有 `base`、`blue`、`violet`、`gold` 四种配色。游戏如何将稀有度映射到样式由 [Deck.tsx](./src/Deck.tsx) 决定。单独用卡框或揭牌时，父容器设置 `position: relative`、`container-type: inline-size`、`aspect-ratio: 152 / 266` 和 `perspective: 1150px`。
- 控制整组尺寸用 `--sp-card-width` 和 `--sp-pack-width`。父容器应给进度条、操作按钮和层叠偏移留白。窄屏竖向排列，小高度横屏把序号和按钮移至两侧。
- 包装设计坐标为 320 × 464，撕口 y = 47。传入已加载的图片、画布或 ImageBitmap，可用 1× 或 2× 同比例素材。让标题和主体避开撕口。多包时提供 `selected` 与 `onSelect`。使用底层 `paintPack(ctx, front, progress, time, flight)` 时，进度为 0–1，后两项分别是撕开和脱离后的秒数，画布显示区域为包宽 4 倍、包高 3 倍，包装居中。

## 验收步骤

1. 在 `/ui.html` 用上、下、左、右和斜向依次移走五张卡。确认跟手、送出方向、计数和自动重播。试短拖、反向收回、快速连点和中途重置。拖到半张卡宽后按住不松，确认只推进一张。观察下层卡背在补位时没有跳角。下一张还在翻面时快速按下、拖动并立即松手，确认只前进一张。
2. 比较渐显、翻面、闪卡和减少动态效果。检查进度、属性图和星屑不挡点击。切换撕包样本，验证顶部点按、右拖、卷边与自动复位。确认点击包身和从底部斜向上拖均无响应。撕开一半停住，检查粒子持续喷出、散开、回落。
3. 在 `/` 检查选包、正常揭牌、收藏、末张滑走和再次开包。桌面、390 × 844 竖屏和 844 × 390 横屏都要能看到卡面与主按钮。
4. 运行 `npm test` 与 `npm run build`。浏览器验证视觉和手感，自动测试覆盖手势、轨迹、回调及模块边界。离线产物为 `dist/StarPaws.html` 和 `dist/Components.html`。
