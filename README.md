# MULTIVERSE_PAWS

「MULTIVERSE PAWS」是用 React、TypeScript、Canvas 2D 和 CSS 透视制作的补充包交互原型。五个系列共 61 张角色卡。系列卡包可反复开启，特殊包从市场、等级宝箱和里程碑领取。

从 GitHub 克隆后，在项目目录依次运行 `npm ci` 和 `npm run build`，再用浏览器打开 `dist/StarPaws.html` 即可离线试玩。

## 试玩

- 在页面底部选包，或用两侧箭头切换。
- 点按顶部封条，或按住封条向右拖动。撕开一半停住时，粒子会持续从撕口喷出。短拖松手会回弹。包身和底封不会触发开包。
- 点卡面、向任意方向划卡或点「下一张」继续。拖到半张卡宽就会自动飞出，短距离滑动则在松手时判断。全部稀有度共用星环爪印卡背，翻到正面后显示角色立绘、五维星盘和两项独立评级的技能。看完末张点「下一包」回到选包页。
- 点爱心收藏，在卡册里可重看。卡册和静音偏好保存在当前浏览器的本地存储中。如果浏览器限制本地文件存储，刷新后进度可能丢失。

## 本地开发

使用 Node.js 22.12+ 和 npm。首次运行先执行 `npm ci`，再用 `npm run dev` 启动开发服务器。电脑默认地址为 <http://127.0.0.1:5173/>，实际端口以终端输出为准。

- `npm test` 运行手势、抽卡和 React 交互测试。
- `npm run build` 做严格类型检查，生成可部署的 `dist/`、离线游戏 `dist/StarPaws.html` 、离线组件库 `dist/Components.html` 和 61 张正式五维长卡的独立预览 `dist/Profiles.html`。
- `npm run preview` 预览构建后的站点，默认端口为 4173。

### 本地 UI 手测

开发和构建预览都会打印「手机手测」地址。手机与电脑连接同一可信 Wi-Fi 后，打开该地址进入卡册。去掉 `/ui.html#binder` 即可访问游戏。保持电脑上的服务运行。开发服务器会提供项目源码，仅在可信局域网使用。

使用 [本地 UI 手测技能](./.agents/skills/local-ui-test/SKILL.md) 或在另一个终端执行 `node .agents/skills/local-ui-test/scripts/check.mjs 5173 '#binder'`，核对电脑和手机入口。端口按本次输出填写，切换 Wi-Fi 后重新获取地址。

## 角色美术

[角色美术规范](./ART_DIRECTION.md)说明像素画风、卡面取景、动作和验收。角色本身有可播放的动作才可送验。

- [角色参考图库](./.agents/skills/character-reference-collector/SKILL.md) · `$character-reference-collector 为《西游记》主要角色收集参考图`。归档脚本需要 Python 3.10+ 和 Pillow。运行 `python3 tests/reference_archive_test.py` 验证离线归档。本地 `art-library/作品/角色/` 不进 Git 或前端包。
- [猫狗像素立绘与动效](./.agents/skills/paws-character-artist/SKILL.md) · `$paws-character-artist 用我提供的原创角色素材设计动态卡面，先在组件库预览`。支持指定多个目录，区分网页参考与实际改编素材。
- [采纳卡面素材](./.agents/skills/adopt-card-art/SKILL.md) · `$adopt-card-art 采纳这批已确认的动态卡面，保留其余待审稿`。按角色和形态核对版本，统一正式目录与文件名，清理对应旧版和参考图，复核合辑及压缩包。

## 动效组件库

运行开发服务器后打开 `/ui.html`，或直接打开 `dist/Components.html`。可单独重播卡堆、撕包、揭牌和控件示例，不读写游戏存档。在「撕包」中点「半开预览」可切换六种粒子样式。点按「卡背」可以预览翻面和独立标志。

- [设计与复用指南](./DESIGN.md) 包含最小接入示例、交互参数、素材规格和验收步骤。
- [组件导出](./src/ui/index.ts) 与 [共享样式](./src/ui/styles.css) 供两个入口共用。替换游戏素材时修改 `src/art/` 与 `src/Pack.tsx`、`src/Deck.tsx` 的接入逻辑。
