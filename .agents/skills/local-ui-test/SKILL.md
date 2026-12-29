---
name: local-ui-test
description: 为 MULTIVERSE PAWS 的本地 UI 手测和手机真机联调查找、启动或复用 Vite，验证电脑和同一 Wi-Fi 的手机入口。游戏与组件入口分别见 paws-game 和 paws-ui。
---

# 本地 UI 手测

从仓库根目录运行。首次缺依赖用 `npm ci`。按[运行游戏](../paws-game/SKILL.md)或[运行组件库](../paws-ui/SKILL.md)确定目标路径，未指定时手测卡册。

1. 运行 `node .agents/skills/local-ui-test/scripts/check.mjs auto '#binder'`，把最后一个参数换成目标锚点或带查询参数和锚点的完整站内路径。脚本只读检查本工作区的 Vite、两个页面及其入口模块。已知端口时把 `auto` 换成实际数字，例如 `5173`。多网卡可用第三个参数指定核实过的本机 Wi-Fi IPv4，避开 VPN 和虚拟网桥。换网络后重新检查。
2. 复用符合要求且通过检查的服务。没有可用服务时开发用 `npm run dev`，验收打包版用 `npm run build` 后 `npm run preview`。预览产物过旧时先重建，已有 preview 可原端口复查。切换工作区或分支后核对版本，必要时重新启动本仓服务。保留可用服务运行，别占用其他项目端口。按实际端口重新检查，失败时区分服务、目标参数和网卡问题。
3. 用 Codex 内置浏览器（iab）打开验证过的目标。游戏沿用玩家原有来源，其余默认用局域网链接。只要求打开时核对页面即可，手测操作按 `DESIGN.md` 的验收步骤进行。要扫码时用 `swift .agents/skills/local-ui-test/scripts/qr.swift '已验证的完整URL' '/临时目录/手测.png'` 生成并展示本地二维码。
4. 回复时给出带相同参数和锚点的电脑链接与同 Wi-Fi 手机链接。说明实际验收范围，电脑访问局域网地址不能证明手机已连通。手机入口失败时保留可用的电脑入口，排查同一 Wi-Fi、访客隔离、局域网代理绕行及系统入站权限。保持现有 VPN、防火墙和系统代理设置，不开公网隧道。
