# MULTIVERSE PAWS 角色美术规范

一张卡先让人看见一只猫或狗，再从它的姿态和细节认出角色。玩家缩到卡册大小时，仍应能读出这张卡最重要的情绪。

项目设计文档记录已定设计与试样状态。[DESIGN.md](./DESIGN.md)记录当前组件和交互。以下将已定规则与制作建议分开，试样参数可随实测调整。

## 从资料到造型

**已定**　正式卡图统一用像素画，角色一律猫化或狗化。用代码逐像素绘制，禁用 ImageGen 和其他 AI 生图工具。缺少必要创作素材时向用户索取。五个系列共 61 张已采纳立绘用于游戏与组件库。2026-12-27 已采纳近黑星空、五套[扩展包封面与系列主图](./ui.html#covers)、[图鉴](./ui.html#catalog)中的逐卡搭配和单卡翻转。

1. 先写一句能画出来的话。比如「猫爪试探着碰了一下水面，又被冒出来的泡泡吓得缩了回去」。以这一个瞬间组织画面。
2. 从体态、气质、经历中选一个能落实到动物外形的依据。垂耳会跟着转头慢半拍，立耳能先于视线转向。猫的短吻、胡须垫和犬的鼻梁、口角要看得清。让发型和帽子顺着耳根生长，避免在人脸上粘两只耳朵。
3. 大头短身，先读剪影，再读眉眼，最后看衣饰。保留两三个最有辨识度的特征。暂时去掉道具检查物种，再去掉背景检查情绪。加入同批角色时并排比较，避免只换衣服和毛色。
4. 特质按第一印象选 0–2 颗，互相独立，善恶、强度和稀有度都不决定数量。次要才艺用画面讲。美术采纳与游戏入池分开记录，首批配置见[游戏卡池](./src/game.ts)。

## 电影感像素插画

**2026-12-17 已定。** 项目角色立绘只采用电影感像素插画。绘制时参照[画法局部对照图](.agents/skills/paws-character-artist/references/style-details.png)呈现的画法。眼睑、瞳孔和口角共同传达神情。用成组的硬边像素、清晰的亮暗切面和带色阴影塑造体积。轮廓在叠压处加深，受光处减弱。毛束、布褶与硬质反光各有不同的边缘和细节密度，让表情和动作焦点最先被看见。

**逐卡决定。** 按角色、故事和用户指定的情境选择场景、时间、天气、光源和配色。站位、朝向、景别、取景、姿势、道具、动作与节奏同样逐卡设计。更换环境后，投影和反光跟随现场光源变化。去掉背景与边框，仍应能从角色画法认出同一系列。

## 像素与光色

**试样起点**　沿用 [绘图工具](./src/art/portraitPixels.ts) 的整数网格。先用轮廓、主色、暗面、受光面分出大块，再补高光和细小材质。转折处以一格起笔，接触阴影可加重，远景减弱对比。轮廓线随环境偏色，别给每根毛描边。用清晰的像素簇表现毛束、布褶和金属，避免模糊缩放和零散噪点。

- 让脸部与背景形成明暗分离，给眼神留出视线方向。用一处最亮的反光强调表情或动作落点，不让高光盖过宝石或稀有度。
- 用明暗与冷暖分开前景和背景。让每个系列有自己的主色，同时保持相近的色阶和线条密度。
- 以 `image-rendering: pixelated` 显示，先看原生尺寸，再看缩略图和放大图。静止部位逐帧对齐，阴影随受光面改变，避免无意的像素跳动。

## 取景与遮挡

| 画面类型 | 尺寸与裁切 | 验收重点 |
| --- | --- | --- |
| 全幅像素画 | 画稿 144 × 160，保持原比例铺入上方画窗。整卡按 [cardGeometry](./src/ui/geometry.ts) 的 180 × 360 单位绘制，宽高比 1∶2 | [TraitFrame](./src/ui/TraitFrame.tsx) 盖在画前。留出左上双宝石、右上最长的 SSR、右下卷叶、底部纹章和切边 |
| [游戏卡面](./src/Deck.tsx) | 揭牌、卡册和详情共用同一张五维长卡。作品包与侧边书签使用[独立系列封面](./src/art/expansions.ts)，不用角色卡图 | 姓名印在立绘下方。开包和图鉴显示卡号，卡册缩略图与册内详情只在姓名下显示作品名。检查宝石和稀有度无遮挡，系列字标避开撕口，书签留足收集进度位置 |

**试画建议**　全幅稿可先把眼睛、鼻尖和动作接触点放在横向 15%–85%、纵向 20%–85% 的区域。耳尖、尾巴、背景光可越出。该区域只是起稿参考，实际以装框后的每个关键姿势为准。测试 SSR 双宝石的遮挡、UR 的分光、N 无宝石时的轮廓，再检查其余组合。比例变化时回到组件测量。

## 实体桌面与卡包印刷

**本版已采纳**　开包、揭牌和翻册都在浅色方格纸桌布上。左下角的绿皮卡册拿到中央再翻开，桌角与[卡册](./ui.html#binder)共用 `BinderCover` 的雕花、星环爪印和字标。商店按品类在木质层板上陈列已解锁的包装，用货签标明领取与补货状态。组件库的[货架](./ui.html#shelf)共用 [PackShelf](./src/PackShelf.tsx)，展示全部款式供比对。近黑星空保留在组件库的封面、图鉴、卡面与卡堆。

- **包装**　[印刷稿](./src/art/print.ts)统一处理正背面、金属箔反光、折痕和压封。字标、包名和张数避开撕口与底封。商店、桌边、盒内和[试撕](./ui.html#pack)从同一份正面稿取图，缩小后仍要认得主图。
- **主图**　[星轨包](./ui.html?pack=orbit#pack)以满版星空衬托行星，远侧轨道藏在星球后，近侧轨道从前方绕过。群星、彗星和王冠包各用独立[像素徽记](./src/art/special.ts)。作品包沿用五套[系列主图](./ui.html#covers)。高阶花色包和高阶作品包保留原主图，加金边、金色封条和「SR · SSR · UR」铭牌。
- **花色**　[卡框](./ui.html#frame)、独立宝石和包装共用[宝石轮廓、切面与高光](./src/ui/traitGem.ts)。长剑为黑桃，圣杯为红桃，星币为黄方片，权杖为绿梅花。卡框镶边随稀有度变化，独立宝石和包装用金边。包装在箔面反光之后印宝石。双花色包的圣杯与权杖只作示意。
- **拿包**　只让中央一包随手腕起伏，左右轻转时能看到轻微的透视变化和箔面反光。桌上其他物件保持安稳。撕包时包装回正，保留封条的可操作空间。
- **侧边书签**　五个系列沿用各自的主图。黄、珊瑚红、青、橙、紫依次对应五个系列。空册不露色签，收到某系列第一张角色卡后才露出对应的那一枚。桌角和合册封皮遵循相同规则，打开后显示对应标识和收集进度。每枚色签夹在对应作品的第一张卡套外沿，随卡套绕书脊转动。翻过的签留在左边，未翻的留在右边。每枚签的高度固定，两面图文都应正读，当前书签略长。所有卡位都留给角色。按系列和稀有度从低到高逐行装入，余下卡套只显示不透明夹层与表面反光，不印锁或卡号。
- **收纳**　[卡包盒](./src/ui/PackBox.tsx)用敞口硬纸盒，深蓝盒面印同一套爪印和字标。盒口只露出收在盒中的余包，打开后按货架分类查看全部库存，计入中央和桌边的包。

**可调参数**　目前按实有款数摆放，1–4 款直接叠放，第 5 款起在右下角放盒，桌边留三处放包。出现门槛、配色与动效时长可随试玩调整。[50 款卡包盒示例](./ui.html?view=box#pack)用编号区分重复包装，仅供检查大量陈列和换包。

## 一件小事，五种动作

**制作建议**　先画能单独成立的静止帧。按遮挡关系分开背景、后侧尾耳、躯干、头和五官、前爪、道具及前景光效。记录耳根、肩、腕、握持点等枢轴。转身或透视变化时重画遮挡面。用逐帧像素变化表达重心、毛发和衣摆的惯性，不能只平移整幅立绘。

| 动作 | 表演与触发 |
| --- | --- |
| 待机 idle | 呼吸带动胸口，耳尾错拍，长停顿后眨眼。首尾连播两轮不跳 |
| 习惯 personality | 一次短促的下意识动作，间隔留白，避免所有卡同步摆动 |
| 招牌 signature | 预备、主动作、短停、余韵、复位。最强姿势缩小后也能辨认 |
| 登场 reveal | 从正面可见时开始，稳定落到待机，不更改共用翻牌节奏 |
| 互动 interaction | 在详情或专用预览入口响应，连续触发有收束。卡堆点按仍然只推进一张 |

初试可用每秒 8–12 个绘制帧，按动作分配停帧。播放按经过时间采样，屏幕刷新率不决定动作速度。用已选静止帧支持减少动态效果、卡册缩略图和不可见卡。离场、切卡、卸载时清理动画回调与监听。动作不抢占手势，不在翻牌前通过特效、声音或读屏透露单卡信息。

## 角色验收标准

**已定**　角色本身有可播放的动作，才有资格作为通过验收的美术样例。静态图可以单独获认可，不能据此把整张角色卡标为通过。翻牌、扫光、粒子、背景移动或整图缩放都不能代替角色表演。

| 状态 | 判断依据 |
| --- | --- |
| 静态研究 | 只有造型或单帧。特质已定不改变验收状态 |
| 动效试样 | 在实际卡框中能播放角色动作，记录预览入口、动作名和观察结果，等待验收 |
| 通过验收 | 角色动作、造型与装框均已验证，用户明确认可动态版本。记录版本和确认依据 |

**已采纳的五维卡面**　2026-12-29 确认五个系列的 61 张正式长卡，包含路飞常态和五档两张。沿用原画与动作。用金属镶边衔接卡图和姓名区，星盘继承各档金属与珐琅色。五维名称和数值沿正五边形顶点向外排布，智慧在左下，敏捷在右下。两项技能各有小徽章，等级独立于整卡。正式档案按作品和角色存放 720 × 1440 的「五维卡面.png」，原有独立画稿及动作文件保留。见[卡面](./ui.html#profiles)和[印刷配置](./src/cardProfiles.ts)。

**已通过验收的动态样例**　五个系列共 61 张角色立绘与动作已采纳并用于游戏和组件库。《赛博朋克 2077》《漫威漫画》《火影忍者》和《JOJO的奇妙冒险》各 12 张，《海贼王》13 张。品种细分为造型参考。游戏使用[逐卡配置](./src/editions.ts)，组件库保留独立试配。减少动态效果时允许显示经挑选的静止帧，验收仍须在正常模式下实际播放。

**风格锚点（2026-12-17 用户点名）**　亚当·重锤、女 V、帕南·帕尔默、竹村五郎、朱迪·阿尔瓦雷兹。用户认为这五张做得最好，新卡的对照基准优先取这五位；其余已通过样例作补充参照。

## 制作与验收

- [角色参考图库](./.agents/skills/character-reference-collector/SKILL.md)按作品与中文角色名归档。保留出处、版本、主参考的选择理由和素材用途。图库用于查阅，直接改编的源素材单独标明来历。原始参考图不进前端包和 Git。
- [角色美术师](./.agents/skills/paws-character-artist/SKILL.md)记录动物选择、分层、取景、动作关键帧和实际产物。单独列出试样、已确认项与待补项。用户采纳后把新样例及适用范围记入本节，同步设计文档。
- 在组件库的[角色预览](ui.html#portrait)中对照原画和装框效果，检查停帧、反复播放、打断与恢复。接入正式卡时另验卡堆、揭牌、卡册和详情。桌面、390 × 844 竖屏和 844 × 390 横屏逐一复核。运行 [项目验收](./DESIGN.md#验收步骤)，记录实际检查过的入口，别把机器检查当成视觉通过。

### 24 张角色的光影与表演（2026-12-20 已采纳）

《赛博朋克 2077》和《漫威漫画》共 24 张角色的光影与表演精修版已获确认，作为组件库的动态样例。保留原造型、场景与动作落点，待机每秒 12 帧，招牌动作每秒 24 帧。局部光色用[分级色带](src/art/portraitLight.ts)绘制，保留高光、像素硬边和透明区域。人物与道具仍按各自的姿势逐帧重画。

| 角色 | 这一轮值得留意的细节 |
| --- | --- |
| 杰克、帕南、竹村 | 杰克第二声笑时手腕向外放松。帕南的发带从耳后扬起，夕阳映在眼底。竹村碗里的热气向上弯曲变细。 |
| 罗格、奥特、艾芙琳 | 罗格追着翻转的硬币看，耳坠慢一拍停下。奥特的插口和眼睛先后亮起，发梢继续后扬。艾芙琳先压下眼睑，再露出笑意。 |
| 重锤、宋昭美、李德 | 重锤的目光移向一侧，胸甲随咆哮逐格升温。宋昭美眼里映出飞鸟。李德的耳机随信号明暗起伏。 |
| 女 V、强尼、朱迪 | 女 V 的碎发随转头掠过面颊。强尼的镜片映出街景。朱迪倒带时，波形映进瞳孔。 |
| 金刚狼、蜘蛛侠、钢铁侠 | 金刚狼的胡须随扑击弹动，爪刃带过夕照。蜘蛛侠甩腕时耳尖稍后摆回。钢铁侠掀甲后挑起一侧嘴角。 |
| 美国队长、雷神、浩克 | 雨水顺着队长的盔沿滑下，盾面映出撞击火花。雷神的锤面刻纹在闪电中亮起。浩克吸气时鼻翼张开，砸地后碎石分批落回。 |
| 夜魔侠、惩罚者、死侍 | 夜魔侠循着两道声波侧耳。惩罚者的左右脸先后映出火光。死侍比心前先在眼里藏一颗小心。 |
| 毒液、万磁王、末日博士 | 毒液的舌尖转弯时带动湿亮反光。万磁王的披风随磁场起伏。末日博士的黑焰将绿光投上斗篷。 |

## 《赛博朋克 2077》角色素材

十二张卡依据用户上传的「赛博朋克2077-12位角色主参考.zip」中同编号的主参考改编。品种及理由与[素材记录](src/art/portraits.ts)一致。下表用每秒 12 帧的原始编号，关键帧从 0 开始。招牌动作播放时按半帧重画，时长不变。特质仅供试配。

| 编号与角色 | 品种 | 造型理由 | 招牌动作 | 待机 / 招牌帧数 | 关键帧 | 建议特质 |
| --- | --- | --- | --- | --- | --- | --- |
| [03 杰克·威尔斯](src/art/partners.ts) | 拳师犬 | 宽嘴一笑就显得亲切，厚实的前爪也适合杰克热情碰拳。 | 碰拳大笑 | 44 / 30 | 11 | 圣杯、长剑 |
| [05 帕南·帕尔默](src/art/badlands.ts) | 德国牧羊犬 | 领路时竖耳听着身后动静，像帕南时刻牵挂着车队。 | 压弯疾驰 | 50 / 36 | 15 | 长剑、圣杯 |
| [06 竹村五郎](src/art/partners.ts) | 秋田犬 | 厚实的颊毛托着严肃的眉眼，衬出竹村身为保镖的克制。 | 挑面慢吸 | 54 / 46 | 16 | 长剑 |
| [07 罗格·阿曼迪亚斯](src/art/legends.ts) | 俄罗斯蓝猫 | 银灰短毛衬出冷静的绿眼，像罗格谈价时打量对手的神情。 | 掷币定价 | 54 / 36 | 15 | 星币 |
| [08 奥特·坎宁安](src/art/legends.ts) | 缅因猫 | 长鬃和耳簇一同扬起，让奥特接入数据墙的瞬间清晰可见。 | 潜入矩阵 | 47 / 31 | 17 | 权杖 |
| [09 艾芙琳·帕克](src/art/legends.ts) | 英国短毛猫 | 圆脸短吻让笑容显得亲近，藏得住艾芙琳谈判时的心思。 | 眨眼邀约 | 58 / 40 | 22 | 圣杯 |
| [10 亚当·重锤](src/art/phantom.ts) | 英国斗牛犬 | 宽颌贴合重锤的机械面甲，张口咆哮时更有压迫感。 | 裂颚咆哮 | 42 / 29 | 12 | 长剑 |
| [11 宋昭美](src/art/phantom.ts) | 土耳其安哥拉猫 | 轻盈的长毛随风扬起，呼应宋昭美渴望自由的心情。 | 目送飞鸟 | 60 / 46 | 25 | 权杖 |
| [12 所罗门·李德](src/art/phantom.ts) | 杜宾犬 | 长吻和警觉的耳形，衬出李德潜伏时不动声色的戒备。 | 侧耳听令 | 49 / 35 | 17 | 长剑 |
| [01 女 V](src/art/cyberpunk2077.ts) | 东方短毛猫 | 大耳先转，尖脸随后探出衣领，正合 V 敏锐的街头直觉。 | 循声回眸 | 52 / 28 | 11 | 长剑 |
| [02 强尼·银手](src/art/cyberpunk2077.ts) | 阿富汗猎犬 | 垂耳长毛像摇滚乐手的披发，衬出强尼散漫不羁的劲头。 | 放低墨镜 | 45 / 32 | 16 | 权杖 |
| [04 朱迪·阿尔瓦雷兹](src/art/cyberpunk2077.ts) | 美国短毛猫 | 圆润的眼廓让朱迪追踪超梦波形时的细微眼神更清楚。 | 倒带追踪 | 48 / 34 | 21 | 星币 |

[角色预览](ui.html#portrait)一次只播放一位。点击头像、箭头或用左右键切换，点卡面放大。品种与理由在卡面下方展示，不印在角色原画上。卡框、宝石只在本页试配。

## 《漫威漫画》角色素材

**已验收。** 十二张卡在第六版的立绘、待机和招牌动作基础上完成了光影与表演精修。钢铁侠和末日博士的独立头像用 `draw…Head` 保留面甲状态，`draw…Face` 只供内部核对骨相。

用近景表现动物的骨相和神情。万磁王的盔沿让出两眼和鼻梁，颊毛向耳后展开。末日博士始终佩戴全脸铁面，鼻梁、短吻和下颌均由钢板包覆，眼孔沿眼睑开口。钢铁侠常态合盔，金面板缩短，颊板沿胡须垫分开。蜘蛛侠、死侍和毒液保留眼周标记，露出虹膜。犬类用垂耳、鼻梁长度、腮部和口角区分，动作中检查刀爪、盾、短棍等与眼鼻的相对位置。

[角色预览](ui.html?series=marvel#portrait)中选择「漫威漫画」，点头像看循环待机，点「播放招牌动作」单次播放并回到待机。待机每秒 12 帧，招牌动作每秒 24 帧，帧号从 0 起算。减少动态效果时分别显示待机首帧和招牌关键帧。切换系列回到该组第一张。十二张卡均已加入组件库的随机样卡。组件库的稀有度和特质仅供试配，游戏使用固定配置。

**第六版动作细节（2026-12-18）**

- 金刚狼先收拳，再沿拳背从指缝伸出三爪。惩罚者从侧举转成正对镜头，第 38 和 47 帧左右交替开火，随后各自后坐、回稳。
- 雷神四指扣柄，拇指反压，锤柄上下两段随虎口转动。蜘蛛侠屈腕扣住中间两指，从腕缝射丝，散开的丝股受力绷直。
- 钢铁侠待机时合盔，眼灯常亮。招牌动作开始后熄灯、解锁下颌。耳侧连杆带动金色面甲越过头顶，翻到脑后。第 25 至 54 帧，面甲完全藏起，额头和两耳之间不留压扁的甲片。第 40 帧露出蓝眼和笑意。面甲沿原路回落，下颌锁紧后点亮眼灯。
- 美国队长举盾后分别在第 18、29、42、56 帧挡下四发子弹。弹头从各自的接触点改向飞离，盾、肩、垂耳依次回弹。
- 浩克挥拳加速落地，落点带出碎石和尘土。夜魔侠的缆绳跟着棍端收放。
- 死侍两爪错开合拢成心再回弹。毒液的舌尖晚于舌根卷起。万磁王张爪带起错时旋转的碎铁。
- 末日博士（毁灭博士）抬起铁手，翻掌后燃起绿黑色火焰。火苗在掌心聚拢，指节、眼下和面甲映出绿光。握爪熄火后回到待机。

源图均取自用户提供的 `漫威漫画.zip`，下表列出压缩包内路径，链接指向随附 `sources.json` 记录的出处。原始资料不打包进前端。

| 角色 | 品种与选种理由 | 招牌动作 | 待机 / 招牌帧数 | 关键帧 | 参考图与出处 |
| --- | --- | --- | --- | --- | --- |
| [金刚狼](src/art/marvelClaws.ts) | 西伯利亚猫。宽颊蓬毛托住尖耳面罩，压低眉眼时更显罗根的凶悍。 | 亮爪扑击 | 46 / 62 | 24 | [`漫威漫画/金刚狼/references/e625a6a86691d1e5a13c5f06c74ff1a22d0a6f6f6bd62ab1685bd8aacdd615fb.webp`](https://www.marvel.com/articles/comics/wolverine-logan-james-howlett-every-costume-list) |
| [蜘蛛侠](src/art/marvelWeb.ts) | 孟加拉猫。修长前肢和灵巧腕爪，让倒挂中的彼得也能准确射丝。 | 倒挂射丝 | 53 / 76 | 32 | [`漫威漫画/蜘蛛侠/references/a94bcd0c2e417c5fe41b3900561d41915eb7e651f61e07a55215a575d51c8aca.webp`](https://www.marvel.com/characters/spider-man-peter-parker/in-comics/profile) |
| [钢铁侠](src/art/marvelIronMan.ts) | 暹罗猫。短吻和宽颊定下面甲的轮廓，开面时露出托尼的蓝眼和笑意。 | 掀甲一笑 | 41 / 80 | 40 | [`漫威漫画/钢铁侠/references/ed384c34715163b9995c386a38a3d83bad4023b9b52b540439696a8a1bbbd275.webp`](https://www.marvel.com/characters/iron-man-tony-stark/in-comics) |
| [美国队长](src/art/marvelArmor.ts) | 拉布拉多寻回犬。宽鼻梁和温和的垂耳，让举盾护人的队长多一分亲近。 | 连挡四发 | 47 / 88 | 42 | [`漫威漫画/美国队长/references/712e2c900aa4514f046b26e3ac322ee2a269394f5a326745a0788cac1b298584.webp`](https://www.marvel.com/characters/captain-america-steve-rogers/in-comics) |
| [雷神](src/art/marvelArmor.ts) | 金毛寻回犬。耳边长毛随挥锤扬起，映着电光显出索尔冲锋时的豪气。 | 挥锤引雷 | 53 / 70 | 34 | [`漫威漫画/雷神/references/ee08897d1e896531f9184726f5dca736bab46aaf472e0130254e3de3e9bd2f9b.jpg`](https://www.marvel.com/comics/issue/44198/thor_god_of_thunder_2012_1) |
| [浩克](src/art/marvelHulk.ts) | 卡斯罗犬。厚颈连着宽肩，短吻咬紧时能看出浩克砸地前的蓄力。 | 怒拳砸地 | 45 / 68 | 30 | [`漫威漫画/浩克/references/be3750dea9524412bfbc87607474b876fd8b1142eda67e8012d37f3b5b8e6284.webp`](https://www.marvel.com/characters/hulk-bruce-banner/in-comics) |
| [夜魔侠](src/art/marvelStreet.ts) | 杜宾犬。高竖的耳尖先转向声源，长吻随后领着夜魔侠挥棍。 | 听声甩棍 | 26 / 68 | 28 | [`漫威漫画/夜魔侠/references/4e3b484856c4b57a2a0841b6841d6290f6915505c6811b7d379e6b3ba24b553c.jpg`](https://www.marvel.com/comics/issue/36508/daredevil-2011-1) |
| [惩罚者](src/art/marvelStreet.ts) | 罗威纳犬。深色宽额压着一双警觉的眼睛，衬出弗兰克的沉默戒备。 | 双枪连射 | 31 / 76 | 38 | [`漫威漫画/惩罚者/references/416ad2e1e80bb8f8146080db47472f31b5214070cadd5d25299ad3c9293b2c14.jpg`](https://mikezeck.com/marvel-comics-3/punisher) |
| [死侍](src/art/marvelStreet.ts) | 德文卷毛猫。外张的大耳和短小的口鼻，让死侍歪头卖乖时格外俏皮。 | 歪头比心 | 29 / 72 | 36 | [`漫威漫画/死侍/references/b6558dde391fc70643bb8adde0146e65172ce2448f11805911a15ebec8988ded.webp`](https://www.marvel.com/characters/deadpool-wade-wilson/in-comics/profile) |
| [毒液](src/art/marvelVenom.ts) | 牛头梗犬。弧形鼻梁一直延到吻端，给毒液咧开的尖牙留出长弧线。 | 裂颚卷舌 | 50 / 80 | 32 | [`漫威漫画/毒液/references/c0f57350269c8bd5af7bbe98cb04e6ecab2e64218bce88cf765e1b298e6dc16e.jpg`](https://www.marvel.com/comics/issue/23477/venom-lethal-protector-1993-1)、[`漫威漫画/毒液/references/c83380045b92d53b80995ec42d9a4c8be7633d7231c08c6be775b8b0ed676dbc.webp`](https://www.marvel.com/characters/venom-eddie-brock) |
| [万磁王](src/art/marvelMagneto.ts) | 挪威森林猫。厚实颈毛托起头盔，抬爪时仍能看出万磁王从容的威势。 | 磁悬废铁 | 48 / 78 | 34 | [`漫威漫画/万磁王/references/d0b08e26c80f50c7f825cb8b5f2d2492af6402622840d2e48cf8dc56d32205da.jpg`](https://en.wikipedia.org/wiki/File:Magneto_%28Marvel_Comics_character%29.jpg) |
| [末日博士](src/art/marvelDoom.ts) | 俄罗斯蓝猫。铁面顺着猫的短吻收拢，露出的琥珀色眼睛透出君主的冷峻。 | 掌心幽焰 | 53 / 92 | 46 | [`漫威漫画/末日博士/references/0bef10ecc416f935423bec7224302d1916e5b60fc0f07af40ee7797b3a58f383.webp`](https://www.marvel.com/articles/comics/exclusive-the-first-look-inside-doctor-doom-1)、[`漫威漫画/末日博士/references/bf3671c6ce072e9cbaf693184392670572d25a33d066854ff1b03e8359e182c0.jpg`](https://www.marvel.com/comics/issue/78642/doctor_doom_2019_1) |

## 三组动漫角色的卡面与动作（2026-12-27 已采纳）

**已验收。** 开发者确认采纳本次精修的 37 张卡面、待机与招牌动作，包括《海贼王》13 张、《火影忍者》12 张和《JOJO的奇妙冒险》12 张。路飞常态和五档各占一张，共用赤柴犬的白吻、笑口和眼下短疤。原画为 144 × 160 像素，沿用已采纳样例的整数像素画法和 [TraitFrame](src/ui/TraitFrame.tsx)。三组均已加入组件库的随机样卡，角色页可逐张播放。角色页可试配卡框和宝石，游戏中使用首批固定配置。

**精修细节**　同一角色按相同帧号比较待机、发力和收势。先看眉弓投影与眼睑怎样改变目光，再看鼻梁、颊毛和口角能否连成有厚度的吻部。动作中，手爪的受力面、指缝暗部和被握物件的反光应跟着接触点移动。

- [常态路飞](ui.html?series=onepiece&card=蒙奇·D·路飞（常态）#portrait)扣紧帽檐时，草编边与缎带的亮度分开，阴影随帽檐落到眉弓。[索隆](ui.html?series=onepiece&card=罗罗诺亚·索隆#portrait)抬刀时，月光勾出刀脊，叼刀处仍能读出咬合关系。
- [鸣人](ui.html?series=naruto&card=漩涡鸣人#portrait)托起螺旋丸时，掌心与衣领映出冷光，护额接住夕照。[雏田](ui.html?series=naruto&card=日向雏田#portrait)推出柔拳，浅色瞳仁和掌垫随视线与手腕转向。
- [承太郎](ui.html?series=jojo&card=空条承太郎#portrait)压下帽檐时，夕阳留在耳缘与金链上。[吉良](ui.html?series=jojo&card=吉良吉影#portrait)先侧目再整理领结，掌根、袖口与衣襟依次叠压。

点击表中姓名可在本地服务中直达该卡。选中后循环待机，每帧约 83.3 毫秒。点「播放招牌动作」从头单播，每帧约 41.7 毫秒，结束后回到待机。切卡打断当前动作，停止后换卡仍停止。减少动态效果时显示待机第 0 帧或表中关键帧。帧号从 0 开始，停顿指对应部位保持姿势，其他部位可继续动作。

改编源均来自用户提供的同名 ZIP。下表保留压缩包内文件路径和随附 sources.json 中的原始出处。第一张是主参考，其余为辅助图。图片不进入前端，注册信息见[角色表](src/art/portraits.ts)。

### 《海贼王》角色素材

[系列预览](ui.html?series=onepiece#portrait)　[动作表](src/art/ocean.ts)

| 角色预览 | 品种与选种理由 | 招牌动作与绘图源码 | 待机 / 招牌帧数 | 关键帧 | 表演节奏 | 参考图与出处 |
| --- | --- | --- | --- | --- | --- | --- |
| [蒙奇·D·路飞（常态）](ui.html?series=onepiece&card=蒙奇·D·路飞（常态）#portrait) | 赤柴犬。上翘的口角和饱满的白吻衬着草帽下藏不住的笑意。 | [迎风按帽](src/art/oceanCaptain.ts) | 51 / 56 | 24 | 第 6 帧迎风眯眼，17 帧右爪扣住草帽，24–30 帧低头压稳，43 帧松爪，54 帧回正。 | [`海贼王/蒙奇·D·路飞（常态）/references/f81b9841a12b9d8f0ba8237f04e7981b19243ecdd66d8efe8c4529881f14e31a.webp`](https://one-piece.com/character/luffy/index.html)、[`海贼王/蒙奇·D·路飞（常态）/references/1f1495e1c7c3f1b4ce033677431bd98e8350fa21c64f45e40d493ccc3f992cd4.jpg`](https://one-piece.com/character/luffy/index.html) |
| [蒙奇·D·路飞（五档）](ui.html?series=onepiece&card=蒙奇·D·路飞（五档）#portrait) | 赤柴犬。延续赤柴的白吻和弯笑眼，仰头露齿让笑声像要冲破云层。 | [踏云弹拳](src/art/oceanCaptain.ts) | 47 / 62 | 26 | 第 11 帧压身蜷爪，21 帧弹起，25–28 帧仰笑冲拳，37 帧回弹，51 帧白发落下，60 帧站稳。 | [`海贼王/蒙奇·D·路飞（五档）/references/8a53c06456ba246d0332bbe728fd484c07b9f4433f6c88d8ea588e1e7175625f.webp`](https://tamashiiweb.com/topics/detail/tn_blog_121.html)、[`海贼王/蒙奇·D·路飞（五档）/references/27adc736951dbdd734bbdd3ef39334d9f032cc4ea2d65e3b1f5f828ffcffe25a.webp`](https://tamashiiweb.com/topics/detail/tn_blog_121.html) |
| [罗罗诺亚·索隆](ui.html?series=onepiece&card=罗罗诺亚·索隆#portrait) | 挪威森林猫。三角脸和层层向外挑的颊毛把独眼剑士的杀气逼向刀锋。 | [咬刃架双刀](src/art/oceanSteel.ts) | 54 / 59 | 25 | 第 7 帧独眼锁定，15 帧沉肩蓄力，23–27 帧咬紧横刀架起双刃，38 帧卸力，57 帧收势。 | [`海贼王/罗罗诺亚·索隆/references/31738c98a4b17c92795c3fb5c02fa8381151c0976f185a62ea7de5b166f63f94.webp`](https://one-piece.com/character/zoro/index.html)、[`海贼王/罗罗诺亚·索隆/references/5be23eeda52077364d05f189e58dc706ee2bfa0e713d28721b15e8d79afacf2f.jpg`](https://one-piece.com/character/zoro/index.html) |
| [娜美](ui.html?series=onepiece&card=娜美#portrait) | 阿比西尼亚猫。琥珀色大眼追着指针走，纤巧的耳尖和栗红毛都显得机灵。 | [举腕看航向](src/art/oceanSisters.ts) | 52 / 57 | 30 | 第 5 帧瞥向记录指针，19 帧腕表举到眼前，28–33 帧眨眼一笑，40 帧垂腕，55 帧发梢回落。 | [`海贼王/娜美/references/4b73d2104a151e1851ae4531a2dcda368c57fd7c37f243b43c3736232de4a4d4.webp`](https://one-piece.com/character/nami/index.html)、[`海贼王/娜美/references/a599001b93f2ecd1db7891c1947efe76787b704ff07ececbdec4498986943ee0.jpg`](https://one-piece.com/character/nami/index.html) |
| [乌索普](ui.html?series=onepiece&card=乌索普#portrait) | 标准贵宾犬。又窄又长的口吻贴着瞄准线，蓬松卷耳从软帽底下挤出来。 | [拉弓狙击](src/art/oceanLookout.ts) | 49 / 55 | 22 | 第 9 帧斜眼瞄准，21–25 帧拉满弓，28 帧弹丸离弦，32 帧弓臂回震，53 帧收手。 | [`海贼王/乌索普/references/56917a94910a39ef521988f6b69ede703146f4a40f2ae952159c8eab3bd2a313.webp`](https://one-piece.com/character/usopp/index.html)、[`海贼王/乌索普/references/1c9815869b98495bf59a505c7c3ed77a4604df18b839a8f9325cf3f0dd4c8b37.jpg`](https://one-piece.com/character/usopp/index.html) |
| [山治](ui.html?series=onepiece&card=山治#portrait) | 萨路基猎犬。细长鼻梁与丝绸般的垂耳顺着侧分金发垂到西装领口。 | [偏头吐烟](src/art/oceanLookout.ts) | 56 / 66 | 36 | 第 13 帧含烟吸气，21 帧火星最亮，32–38 帧仰头吐烟，49 帧低头，63 帧额发落定。 | [`海贼王/山治/references/e2f80d796765ee1776c9f388d21c19bbfba5db55cfb91764d1f1bdccf34a7a32.webp`](https://one-piece.com/character/sanji/index.html)、[`海贼王/山治/references/1fc061c3e1e7e038151e03e283ab957fc4eccf64ca317884c294be95b5d5e7cf.jpg`](https://one-piece.com/character/sanji/index.html) |
| [托尼托尼·乔巴](ui.html?series=onepiece&card=托尼托尼·乔巴#portrait) | 博美犬。圆圆的蓬松颊毛托起蓝鼻头，兴奋时小短爪刚够到脸颊。 | [捧脸雀跃](src/art/oceanDoctors.ts) | 42 / 51 | 20 | 第 6 帧眼里闪星，11 帧屈身，18–21 帧腾起捧脸，29 帧落地，37 帧小跳，49 帧帽子回稳。 | [`海贼王/托尼托尼·乔巴/references/919c433e6665f1792a0a9ba51613a56f4108a047189afd8dc5aafe6dc3772d26.webp`](https://one-piece.com/character/chopper/index.html)、[`海贼王/托尼托尼·乔巴/references/925330f1659c52641107f3d0042b43505e0ecbba1b530f643c86a71749a8b4fe.jpg`](https://one-piece.com/character/chopper/index.html) |
| [妮可·罗宾](ui.html?series=onepiece&card=妮可·罗宾#portrait) | 俄罗斯蓝猫。细长的眼尾和灰蓝短毛藏在黑发之间，交爪时依然沉静。 | [交爪花开](src/art/oceanSisters.ts) | 61 / 68 | 34 | 第 10 帧垂眼，21 帧双腕相叠，30–39 帧抬眼定势，48 帧花瓣飘散，65 帧放下双爪。 | [`海贼王/妮可·罗宾/references/dd76bc5278024049f3d66f273eafe0780ebb64425b44768e6bc2f70a4493f95c.webp`](https://one-piece.com/character/robin/index.html)、[`海贼王/妮可·罗宾/references/ad0b52c5c3c95b4981f86c9263a63f4fb5174c32dd9fbfba1cca106423d01372.jpg`](https://one-piece.com/character/robin/index.html)、[`海贼王/妮可·罗宾/references/8a006e44b32e9de3a966c337cf9c76a5d292037e845410e25a206a04970b990e.jpg`](https://one-piece.com/figure/80877/index.html) |
| [弗兰奇](ui.html?series=onepiece&card=弗兰奇#portrait) | 拳师犬。方阔短吻恰好围住金属鼻，厚颈能撑起一对夸张的机械肩。 | [钢拳合星](src/art/oceanStage.ts) | 46 / 53 | 23 | 第 8 帧两肘外展，17 帧钢拳对撞，21–27 帧并拳喊出口号，34 帧分开，50 帧卸力。 | [`海贼王/弗兰奇/references/e26e8e9ad195f96441535e6c07de79ddf2a36a136b7b09a7491357b1c9aaad2e.webp`](https://one-piece.com/character/franky/index.html)、[`海贼王/弗兰奇/references/a35a102c868fc6493296e798b4a95f0ae14283f0a9ebac29d7e0725b533f57b6.jpg`](https://one-piece.com/character/franky/index.html) |
| [布鲁克](ui.html?series=onepiece&card=布鲁克#portrait) | 东方短毛猫。大耳和尖细下巴把卷发里的猫头骨拉长，张口唱歌时尤其醒目。 | [拨弦高歌](src/art/oceanStage.ts) | 49 / 64 | 29 | 第 12 帧举爪，19 帧下拨，26–32 帧仰头唱高音，41 帧回拨，61 帧王冠归位。 | [`海贼王/布鲁克/references/ed40e732aa63e446febbee6847f5aa1cf8298ed124191b080bb8888ae01d1845.webp`](https://one-piece.com/character/brook/index.html)、[`海贼王/布鲁克/references/e80b525cd91d369abf8aebb74d9e740de36527c4d8a2eeff9013fafdec402ce4.jpg`](https://one-piece.com/character/brook/index.html) |
| [甚平](ui.html?series=onepiece&card=甚平#portrait) | 英国斗牛犬。宽平的鼻梁和前突的下颚衬着獠牙，低稳的肩背托住水势。 | [沉肩推浪](src/art/oceanCaptains.ts) | 64 / 72 | 33 | 第 14 帧吸气蓄掌，23 帧沉肩，31–36 帧掌根推出水浪，45 帧水珠散开，68 帧归位。 | [`海贼王/甚平/references/99dd09a8b5976cf4da9e52e1ff13f4d85dccbe55bcb0698b99af5e2707ccc36b.webp`](https://one-piece.com/character/Jinbe/index.html)、[`海贼王/甚平/references/befe8027ec09a455324cb873c2b5c86f7dd2bcc28444bb5cfa2833bc5e6b8b32.jpg`](https://one-piece.com/character/Jinbe/index.html) |
| [特拉法尔加·罗](ui.html?series=onepiece&card=特拉法尔加·罗#portrait) | 英国短毛猫。宽颊托住压得很低的斑点帽，半垂的眼睑透出冷静和戒备。 | [展爪张开手术空间](src/art/oceanDoctors.ts) | 58 / 65 | 32 | 第 8 帧循目光低头，18 帧送肩，26 帧指爪张开，32–39 帧空间定形，52 帧收腕，63 帧复位。 | [`海贼王/特拉法尔加·罗/references/f867f4b5f8f3520b234c6bb2fd80a96e1ae678b90bb9c854e7ee546ad76f275c.png`](https://one-piece.com/character/law/index.html)、[`海贼王/特拉法尔加·罗/references/0d6bd29200e91fbfd33c672bffc7208426d21486a1a05451f168148633ae4380.jpg`](https://one-piece.com/character/law/index.html) |
| [马歇尔·D·蒂奇](ui.html?series=onepiece&card=马歇尔·D·蒂奇#portrait) | 黑褐色猎浣熊犬。垂耳接进浓黑胡须，宽吻咧开时让整排豁牙都跟着晃动。 | [举杯狂笑](src/art/oceanCaptains.ts) | 53 / 70 | 34 | 第 11 帧探身举杯，22 帧笑出第一声，31–36 帧仰头再笑，46 帧酒杯回晃，67 帧胡须落定。 | [`海贼王/马歇尔·D·蒂奇/references/82f2ae512dce740c4053089f2c3033bd4aa1aa0010b7dbb648e52ab9574771ef.png`](https://one-piece.com/character/Marshall_D_Teech/index.html)、[`海贼王/马歇尔·D·蒂奇/references/fdbed9504dbe50a09a17616deb6a485c0a2d027a0298c259a6311067cdc132f7.png`](https://one-piece.com/character/Marshall_D_Teech/index.html) |

### 《火影忍者》角色素材

[系列预览](ui.html?series=naruto#portrait)　[动作表](src/art/ninja.ts)

| 角色预览 | 品种与选种理由 | 招牌动作与绘图源码 | 待机 / 招牌帧数 | 关键帧 | 表演节奏 | 参考图与出处 |
| --- | --- | --- | --- | --- | --- | --- |
| [漩涡鸣人](ui.html?series=naruto&card=漩涡鸣人#portrait) | 柴犬。赤毛两侧的白颊托起三道纹，咧开嘴便露出好胜的笑。 | [翻掌螺旋丸](src/art/ninjaFlash.ts) | 41 / 55 | 23 | 第 4 帧看掌心，11 帧后坐，21–27 帧托住旋丸，腕先落再收肩。 | [`火影忍者/漩涡鸣人/references/6b046b232bcbed5dc62e11c56f5a864bb1310635141174bcc5c3219c87f62cc0.png`](https://www.tv-tokyo.co.jp/contents/naruto/chara.html) |
| [波风水门](ui.html?series=naruto&card=波风水门#portrait) | 苏格兰牧羊犬。长鼻梁引出沉着的侧影，颈边长毛随白披风向后扬。 | [飞雷神亮刃](src/art/ninjaFlash.ts) | 42 / 48 | 19 | 第 9 帧眯眼，14 帧向前闪身，17–23 帧稳住苦无，披风最后落下。 | [`火影忍者/波风水门/references/c4c6fdff86c335de62074a291cc4ec21c8766a7604bb527eb6d5ff82ba8cedd7.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara055) |
| [宇智波佐助](ui.html?series=naruto&card=宇智波佐助#portrait) | 俄罗斯蓝猫。楔形脸压低后眼角越发锋利，蓝灰短毛映出掌中电光。 | [俯身千鸟](src/art/ninjaUchiha.ts) | 40 / 46 | 19 | 第 7 帧撤肩，15 帧探身，18–22 帧掌心聚雷，电弧先于发梢收尽。 | [`火影忍者/宇智波佐助/references/3131743bf53e4865e66d59d0d23b0f26e9bf43071bebd679f2dc201b2fb25319.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara009) |
| [宇智波鼬](ui.html?series=naruto&card=宇智波鼬#portrait) | 孟买猫。乌亮的短毛隐进高领，平静的圆眼只在鸦群掠过时睁大。 | [睁眼放鸦](src/art/ninjaUchiha.ts) | 40 / 54 | 23 | 第 9–12 帧闭眼，19 帧抬颏，21–28 帧衣领停住，乌鸦振翅飞离。 | [`火影忍者/宇智波鼬/references/44229873b3172e8ca42a48fe40c5b736e2384dfdb1236bd676a6c2729fd2b0f1.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara079) |
| [春野樱](ui.html?series=naruto&card=春野樱#portrait) | 日本短尾猫。玲珑的尖脸衬出明亮绿眼，前爪挥出时短毛贴紧肩头。 | [蓄力怪力拳](src/art/ninjaStrength.ts) | 36 / 45 | 18 | 第 10 帧肩向后蓄力，17–20 帧拳锋停在近景，24 帧发尾甩回。 | [`火影忍者/春野樱/references/c1d31582a0683dbdc362286c4b0bc396fc3c7173e5b119345953949f5b6d7a39.png`](https://www.tv-tokyo.co.jp/contents/naruto/chara.html) |
| [纲手](ui.html?series=naruto&card=纲手#portrait) | 秋田犬。宽额给菱形印留出位置，厚实的肩背和大爪压得住场面。 | [拍案定夺](src/art/ninjaStrength.ts) | 41 / 56 | 25 | 第 16 帧抬头，22–32 帧落爪压桌，25 帧碎屑弹起，收爪后再抬头。 | [`火影忍者/纲手/references/3f5d42b379feb93fe374d0fb7244ff4088a702aea20a2a988df32fa4df8f8dfc.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara050) |
| [旗木卡卡西](ui.html?series=naruto&card=旗木卡卡西#portrait) | 西伯利亚雪橇犬。银灰立耳呼应向后飞起的发束，眉骨压住面罩上的独眼。 | [掀额亮眼](src/art/ninjaLeaf.ts) | 40 / 63 | 30 | 第 14 帧触到斜护额，23–36 帧举稳，27 帧红眼全开，48 帧松爪。 | [`火影忍者/旗木卡卡西/references/c504c64b73181746360196619e7438b84bf3b9f96868fee0b65c4408cda31ac1.png`](https://www.tv-tokyo.co.jp/contents/naruto/chara.html) |
| [日向雏田](ui.html?series=naruto&card=日向雏田#portrait) | 布偶猫。浅面色和圆眼保留柔和神态，颈边长毛衬出推出的掌心。 | [白眼柔拳](src/art/ninjaLeaf.ts) | 44 / 53 | 23 | 第 8 帧敛目，13 帧看向前方，22–27 帧推出柔掌，发梢稍后垂落。 | [`火影忍者/日向雏田/references/0a8b8be1da66c47f586ee87bc099b52643868b480f43251ae586d93c7fc5df71.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara038) |
| [奈良鹿丸](ui.html?series=naruto&card=奈良鹿丸#portrait) | 阿比西尼亚猫。棕红窄脸斜靠一只前爪，半垂的杏眼悄悄看向下一步棋。 | [托腮落子](src/art/ninjaShadow.ts) | 44 / 59 | 34 | 第 11 帧险些睡着，17 帧抬眼，25 帧提子，32–39 帧按稳王将。 | [`火影忍者/奈良鹿丸/references/4bf641f69ad33fcc28c6f180ed11a3ba5d04511c27bcd93f6407a1082f52da8a.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara034) |
| [大蛇丸](ui.html?series=naruto&card=大蛇丸#portrait) | 俄罗斯猎狼犬。窄长的吻部向前探出，垂耳藏在直发下露出一线金瞳。 | [探颈吐信](src/art/ninjaShadow.ts) | 46 / 58 | 29 | 第 10 帧稍撤，16 帧探舌，26–30 帧舌尖垂到领边，40 帧再试探一次。 | [`火影忍者/大蛇丸/references/b9ba88705425d8154daf0493fc90c3310bb9f5bb547fb86edf454a409a0ac159.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara116) |
| [我爱罗](ui.html?series=naruto&card=我爱罗#portrait) | 英国短毛猫。圆脸衬出深眼圈下的浅绿双眼，收紧的前爪适合抱臂守候。 | [抱臂起砂](src/art/ninjaSand.ts) | 46 / 57 | 29 | 第 7 帧侧目，17 帧收紧双臂，27–31 帧砂浪护住身侧，53 帧落定。 | [`火影忍者/我爱罗/references/5fba824f468011bb4c411c1178e9334dcbf3a61e2413441ecc37a7a6af601af0.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara061) |
| [自来也](ui.html?series=naruto&card=自来也#portrait) | 大白熊犬。垂耳和厚颈毛融进满头白发，阔嘴笑开时两颊一起抬高。 | [竖爪大笑](src/art/ninjaSand.ts) | 44 / 57 | 19 | 第 15 帧并起两趾，17–22 帧仰头笑开，33 帧再笑一声后收爪。 | [`火影忍者/自来也/references/18fc5fe4a7d183773cd08ef62018996db0040ff6af9477b258d685d091668467.png`](https://naruto-game-sc.bn-ent.net/character/detail.php?c=chara049) |

### 《JOJO的奇妙冒险》角色素材

[系列预览](ui.html?series=jojo#portrait)　[动作表](src/art/bizarre.ts)

| 角色预览 | 品种与选种理由 | 招牌动作与绘图源码 | 待机 / 招牌帧数 | 关键帧 | 表演节奏 | 参考图与出处 |
| --- | --- | --- | --- | --- | --- | --- |
| [乔纳森·乔斯达](ui.html?series=jojo&card=乔纳森·乔斯达#portrait) | 伯恩山犬。宽厚的肩背稳稳托起沉重护腕，白鼻梁映着正直的目光。 | [波纹重拳](src/art/bizarre.ts) | 54 / 69 | 28 | 第 13 帧沉肩蓄力，第 25 帧拳背冲到近前，停至 32 帧，金光沿护腕退去。 | [`JOJO的奇妙冒险/乔纳森·乔斯达/references/1a28a08bf8e8e69f13eff3f55f39ed0cfafdcd9539082afc3ead1c29886d16ba.png`](https://jojo-portal.com/anime/pb-bt/character/pb/01/) |
| [乔瑟夫·乔斯达](ui.html?series=jojo&card=乔瑟夫·乔斯达#portrait) | 索马里猫。机灵的大耳抢在眼神前转动，蓬松颊毛衬出挑衅的笑意。 | [抢答指人](src/art/bizarre.ts) | 42 / 61 | 24 | 第 6 帧挑眉，第 17 帧甩爪指向对手，眨单眼笑到26帧，围巾随后落回。 | [`JOJO的奇妙冒险/乔瑟夫·乔斯达/references/1fe50e93496777e259ddf2c064673d2c923b5d863c080c6be980a0fa4e07fef1.png`](https://jojo-portal.com/anime/pb-bt/character/bt/01/) |
| [空条承太郎](ui.html?series=jojo&card=空条承太郎#portrait) | 杜宾犬。硬朗长吻探出压低的帽檐，冷眼与立耳始终朝向对手。 | [压帽凝视](src/art/bizarre.ts) | 57 / 76 | 38 | 第 19 帧爪尖抵住帽檐，第 34 帧压低停至 43 帧，先松爪再抬头。 | [`JOJO的奇妙冒险/空条承太郎/references/5da319c6d68ea71406ea6e1f485bb4c9a730df0464d826501a2d3016f942ea1b.png`](https://jojo-portal.com/anime/sc/character/01/) |
| [迪奥·布兰度](ui.html?series=jojo&card=迪奥·布兰度#portrait) | 缅因猫。高耳簇与金色长鬃一齐后扬，宽颌容得下放肆的狂笑。 | [仰天狂笑](src/art/bizarre.ts) | 48 / 82 | 42 | 第 14 帧先露尖牙，第 24 帧短笑，第40至 47 帧仰头长笑，鬃毛最后垂落。 | [`JOJO的奇妙冒险/迪奥·布兰度/references/16a0485dc825572de7fcdbd289b976728ed052a85cc1ea2f354a233209e18d5c.png`](https://jojo-portal.com/anime/sc/character/07/) |
| [花京院典明](ui.html?series=jojo&card=花京院典明#portrait) | 阿比西尼亚猫。细长的脸和灵巧短吻，衬出花京院专心卷动樱桃的神情。 | [舌尖滚樱桃](src/art/bizarre.ts) | 50 / 80 | 36 | 第 20 帧把樱桃放到舌尖，左右滚动两次，第54至 58 帧停在唇边再接回。 | [`JOJO的奇妙冒险/花京院典明/references/81f9fc1ed6abdb83442392054f928486d4cdb79a9ba72819a90466d99776ee4f.png`](https://jojo-portal.com/anime/sc/character/02/) |
| [伊奇](ui.html?series=jojo&card=伊奇#portrait) | 波士顿梗犬。保留原本的蝠耳与额头白斑，短吻贴地仍能看出不耐烦。 | [伏地扬沙](src/art/bizarre.ts) | 46 / 63 | 26 | 第 8 帧竖耳，第 17 帧压低鼻尖，第24至 29 帧双爪撑开，沙浪越过肩头。 | [`JOJO的奇妙冒险/伊奇/references/01109acda0dc49e649503de26824ce889f60fd1c5a2113d851f9aa15c121b9d1.png`](https://jojo-portal.com/anime/sc/character/06/) |
| [东方仗助](ui.html?series=jojo&card=东方仗助#portrait) | 柴犬。厚实腮毛连着上扬的嘴角，修好东西时笑得格外得意。 | [复原心章](src/art/bizarre.ts) | 49 / 74 | 39 | 第 16 帧托起断片，第 32 帧合拢心章，第37至 44 帧停下来一笑，碎片随收爪散开。 | [`JOJO的奇妙冒险/东方仗助/references/0e19a225a74326b07a19deb73a62c3f53a36df1bf1b1b48fd35aea097855473e.png`](https://jojo-portal.com/anime/du/character/01/) |
| [岸边露伴](ui.html?series=jojo&card=岸边露伴#portrait) | 东方短毛猫。窄脸顺着笔尖朝纸面俯下，大耳上的吊坠还在轻轻晃。 | [落笔成画](src/art/bizarre.ts) | 56 / 83 | 49 | 第 16 帧笔尖落纸，折笔勾出猫耳，第46至 51 帧停笔，翻过这页后复位。 | [`JOJO的奇妙冒险/岸边露伴/references/030a26c2436bfc034d11c4dfa7e00230f84672ee88500d8caac1591d4e7a35ac.png`](https://jojo-portal.com/anime/du/character/04/) |
| [吉良吉影](ui.html?series=jojo&card=吉良吉影#portrait) | 俄罗斯蓝猫。冷灰短毛贴着瘦削颊骨，低头理领带时眼神仍在提防。 | [侧目理领](src/art/bizarre.ts) | 61 / 71 | 33 | 第 6 帧目光先偏去一侧，第 21 帧握住歪斜的领结，扶正停至 41 帧才松爪。 | [`JOJO的奇妙冒险/吉良吉影/references/812e7bae28e11abf15439ca1d4a1369c4ba0d2e3790bf4a35cb627a45fedc9d9.png`](https://jojo-portal.com/anime/du/character/32/) |
| [乔鲁诺·乔巴拿](ui.html?series=jojo&card=乔鲁诺·乔巴拿#portrait) | 金渐层英国短毛猫。浑圆的额头托着三个金发卷，清亮绿眼追着新芽展开。 | [掌心萌芽](src/art/bizarre.ts) | 52 / 91 | 54 | 第 21 帧摊爪，第 29 帧从掌心抽出嫩芽，第50至 59 帧花瓣盛开，合爪收回。 | [`JOJO的奇妙冒险/乔鲁诺·乔巴拿/references/342285ba0d61c746a7e9b2bd2df2df73bffffdd625290a0fdbaf4f4c841affc9.png`](https://jojo-portal.com/anime/gw/character/01/) |
| [布鲁诺·布加拉提](ui.html?series=jojo&card=布鲁诺·布加拉提#portrait) | 英国可卡犬。齐腮的黑色垂耳顺着脸颊垂落，衬出拉开裂隙时的沉着。 | [拉开裂隙](src/art/bizarre.ts) | 47 / 78 | 41 | 第 12 帧扣住拉环，向右划开裂隙，第35至 44 帧停住察看，反手拉合再松开。 | [`JOJO的奇妙冒险/布鲁诺·布加拉提/references/499394c7153c7bed24a31c696726d7b07401a1bcdb0ab6f7d95d428e1dd61efc.png`](https://jojo-portal.com/anime/gw/character/02/) |
| [空条徐伦](ui.html?series=jojo&card=空条徐伦#portrait) | 孟加拉猫。带斑纹的灵活前肢绷开丝线，挑起的眼尾透着不服输。 | [双爪绷线](src/art/bizarre.ts) | 51 / 70 | 31 | 第 12 帧双爪靠近绕线，第 25 帧骤然拉紧，绷住至 34 帧，余震沿丝线散去。 | [`JOJO的奇妙冒险/空条徐伦/references/a00b331ace73cd7176034936ff1df2d68d069a4d1f5629ca2caca1e35ee0ec21.png`](https://jojo-portal.com/anime/so/character/) |
