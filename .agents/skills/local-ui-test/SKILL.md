---
name: local-ui-test
description: 在 MULTIVERSE PAWS 启动或重用本地前端进行 UI 手测、打开组件库或游戏预览、手机真机联调时使用。每次都验证电脑与同一 Wi-Fi 的手机入口，并给出带正确页面锚点的局域网链接。
---

# 本地 UI 手测

在仓库根目录运行，使用项目 Vite 配置。默认手测卡册，用户指定其他组件时保留对应锚点。

1. 查看当前 Vite 端口和进程目录。已有本项目服务时先用下方脚本验证，可用就复用。首次缺依赖时用 `npm ci`。开发用 `npm run dev`，验收打包版用 `npm run build` 后运行 `npm run preview`。使用实际端口，保留服务运行。若旧进程显式绑定回环地址，只重启确认属于本项目的对应服务，不占用其他项目端口。
2. 验证当前 Wi-Fi 的 IPv4、回环地址和两个页面的入口模块。例如 `node .agents/skills/local-ui-test/scripts/check.mjs 5173 '#binder'`。其他组件锚点见 `src/examples.tsx` 的 `links`。多网卡时核实 Wi-Fi 后可传第三个参数指定本机地址。避免 VPN、虚拟网桥与旧 IP。换网络后重新检查。
3. 用 Codex 内置浏览器打开脚本输出的局域网 URL，按 `DESIGN.md` 核对目标操作。游戏使用同端口的根路径。需要手机扫码时，在 macOS 执行 `swift .agents/skills/local-ui-test/scripts/qr.swift '已验证的完整URL' '/临时目录/手测.png'`，将二维码作为本地图片展示。无需把地址提交给外部二维码服务。
4. 回复时给出手机链接和电脑链接。说明实际验收范围，电脑访问局域网地址或模拟手机尺寸不能证明真机已连通。若电脑可访问而手机失败，检查同一 Wi-Fi、访客隔离、局域网代理绕行及系统入站权限。保持现有 VPN、防火墙和系统代理设置，不开公网隧道。
