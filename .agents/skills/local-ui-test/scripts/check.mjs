// node check.mjs [auto | vite-port] [#section | /path?query#section] [local-ipv4]
import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { get } from 'node:http'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../../..', import.meta.url)).replace(/\/$/, '')
const [port = 'auto', target = '#binder', selected] = process.argv.slice(2)
const legacy = port !== 'auto' && target.startsWith('#')

async function destination() {
  if (process.cwd() !== root) throw new Error('请在仓库根目录运行 ' + root)
  if (port !== 'auto' && !(/^[1-9]\d*$/.test(port) && +port <= 65535)) throw new Error('请传入 auto 或实际端口')
  const path = target.startsWith('#') ? '/ui.html' + target : target
  if (!/^\/(?:ui\.html)?(?:[?#]|$)/.test(path)) throw new Error('请输入游戏或组件库的站内路径')
  const url = new URL(path, 'http://127.0.0.1')
  const query = url.searchParams
  const game = url.pathname === '/'
  const links = readFileSync('src/examples.tsx', 'utf8').match(/const links\s*=\s*\[([^\]]+)\]/)?.[1]
  const sections = game ? ['', '#home', '#market', '#trophies', '#album'] : links?.match(/#[a-z-]+/g)
  const section = url.hash === '#portraits' ? '#portrait' : url.hash
  if (!sections?.includes(section)) throw new Error('请核对页面锚点 ' + sections?.join(' '))
  if (query.size) {
    const { tsImport } = await import('tsx/esm/api')
    let valid = false
    if (game) {
      const { xpForLevel } = await tsImport('../../../../src/level.ts', import.meta.url)
      const level = query.get('demoLevel')
      // gameSession falls back to level 1 outside the save format's XP range.
      valid = query.size === 1 && /^[1-9]\d*$/.test(level) && Number.isSafeInteger(+level) && xpForLevel(+level) <= 2 ** 40
    }
    if (section === '#profiles') valid = query.size === 1 && query.get('view') === 'grid'
    if (section === '#pack') {
      const { specialById } = await tsImport('../../../../src/packCatalog.ts', import.meta.url)
      valid = query.size === 1 && (query.get('view') === 'box' || specialById(query.get('pack')))
    }
    if (section === '#portrait') {
      const { portraitSeries } = await tsImport('../../../../src/art/portraits.ts', import.meta.url)
      const series = portraitSeries.find(item => item.id === query.get('series'))
      valid = series && (query.size === 1 || (query.size === 2 && series.cards.some(card => card.name === query.get('card'))))
    }
    if (!valid) throw new Error('请核对目标页和查询参数 ' + path)
  }
  return url.pathname + url.search + url.hash
}

function servers() {
  // Match the listener's actual working directory before sending any HTTP requests.
  const list = spawnSync('lsof', ['-nP', '-a', '-c', 'node', '-i4TCP', '-sTCP:LISTEN', '-Fpn'], { encoding: 'utf8' })
  if (list.error) throw list.error
  const result = []
  for (const record of list.stdout.split(/^p/m).slice(1)) {
    const pid = record.split('\n')[0]
    for (const [, host, number] of record.matchAll(/^n(\*|127\.0\.0\.1):(\d+)$/gm)) {
      if (port !== 'auto' && port !== number) continue
      const cwd = spawnSync('lsof', ['-a', '-p', pid, '-d', 'cwd', '-Fn'], { encoding: 'utf8' })
      if (!cwd.stdout?.split('\n').includes('n' + root)) continue
      const command = spawnSync('ps', ['-ww', '-p', pid, '-o', 'command='], { encoding: 'utf8' }).stdout
      const vite = command?.trim().match(/\/node_modules\/(?:\.bin\/vite|vite\/bin\/vite\.js)(?:\s+(preview))?(?=\s+-|$)/)
      if (vite) result.push({ port: number, lan: host === '*', mode: vite[1] ?? 'dev' })
    }
  }
  return result
}

function staleBuild() {
  const modified = path => statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? 0
  const built = Math.min(modified('dist/index.html'), modified('dist/ui.html'))
  const files = ['index.html', 'ui.html', 'vite.config.ts', 'package-lock.json', '.git/HEAD',
    ...readdirSync('src', { recursive: true }).map(path => 'src/' + path)]
  return files.some(path => modified(path) > built)
}

function localIP() {
  const lan = Object.entries(networkInterfaces()).flatMap(([name, addresses]) =>
    addresses.filter(({ internal, family, address }) =>
      !internal && family === 'IPv4' && /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(address)
    ).map(({ address }) => ({ name, address })),
  )
  const ports = process.platform === 'darwin' && !selected
    ? execFileSync('/usr/sbin/networksetup', ['-listallhardwareports'], { encoding: 'utf8' }) : ''
  const wifi = ports.match(/Hardware Port: Wi-Fi\s+Device: (\S+)/)?.[1]
  const options = selected ? lan.filter(item => item.address === selected)
    : lan.filter(({ name }) => wifi ? name === wifi : !/^(utun|tun|tap|docker|bridge|veth|wg|tailscale)/i.test(name))
  if (options.length !== 1) throw new Error('请核对当前 Wi-Fi，必要时用第三个参数指定本机局域网 IP。候选 ' + JSON.stringify(lan))
  return options[0].address
}

function read(url, type) {
  return new Promise((resolve, reject) => {
    const request = get(url, { signal: AbortSignal.timeout(4000) }, response => {
      if (response.statusCode !== 200 || !response.headers['content-type']?.includes(type)) {
        response.resume()
        reject(new Error(url + ' 未返回预期的 ' + type + '，HTTP ' + response.statusCode))
        return
      }
      let data = ''
      response.setEncoding('utf8').on('data', part => { data += part })
      response.on('end', () => resolve(data))
      response.on('error', reject)
    })
    request.on('error', reject)
  })
}

async function check(base, mode) {
  for (const [path, id, source, bundle] of [['/', 'root', 'main', 'index'], ['/ui.html', 'examples', 'preview', 'ui']]) {
    const html = await read(base + path, 'text/html')
    const entry = html.match(/<script[^>]+src="((?:\/src\/|\.\/assets\/)[^"]+)"/)?.[1]
    const expected = mode === 'dev' ? entry?.replace(/\?t=\d+$/, '') === '/src/' + source + '.tsx'
      : entry?.startsWith('./assets/' + bundle + '-') && /^\.\/assets\/[\w-]+\.js$/.test(entry)
        && readFileSync('dist/' + bundle + '.html', 'utf8').includes(entry)
    if (!expected || !html.includes('id="' + id + '"') || !html.includes('MULTIVERSE PAWS')) {
      throw new Error('请核对项目和页面 ' + base + path)
    }
    const js = await read(new URL(entry, base + path), 'javascript')
    if (!js.includes('getElementById("' + id + '")') && !js.includes("getElementById('" + id + "')")) {
      throw new Error('入口模块与页面不匹配 ' + entry)
    }
  }
}

async function main() {
  const path = await destination()
  const found = servers()
  if (!found.length) throw new Error('未找到本仓对应的 Vite 服务，请核对端口或运行 npm run dev')
  let ok = false
  for (const server of found) {
    try {
      const desktop = 'http://127.0.0.1:' + server.port
      await check(desktop, server.mode)
      const stale = server.mode === 'preview' && staleBuild()
      if (stale) console.error(server.mode, server.port, '产物可能过旧，请先 npm run build 再复查')
      else if (!legacy) console.log(server.mode, server.port)
      const print = (label, base) => console.log(label, base + path, ...(legacy ? [base + '/'] : []))
      print('电脑', desktop)
      if (!server.lan) throw new Error('仅监听回环地址，请用项目默认配置启动')
      const phone = 'http://' + localIP() + ':' + server.port
      await check(phone, server.mode)
      print('同 Wi-Fi 手机', phone)
      if (!stale || legacy) ok = true
    } catch (error) {
      console.error(server.port, error.message)
    }
  }
  if (!ok) process.exitCode = 1
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
