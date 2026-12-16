// Usage: node check.mjs <vite-port> [#section] [local-ipv4]
import { execFileSync } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { get } from 'node:http'

const [port, section = '#binder', selected] = process.argv.slice(2)
if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535 || !/^#[a-z-]+$/.test(section)) {
  throw new Error('请传入 Vite 实际端口和组件锚点，例如 5173 "#binder"')
}

const lan = Object.entries(networkInterfaces()).flatMap(([name, addresses]) =>
  addresses.filter(({ internal, family, address }) =>
    !internal && family === 'IPv4' && /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(address)
  ).map(({ address }) => ({ name, address })),
)
function wifiDevice() {
  if (process.platform !== 'darwin') return
  const ports = execFileSync('/usr/sbin/networksetup', ['-listallhardwareports'], { encoding: 'utf8' })
  return ports.match(/Hardware Port: Wi-Fi\s+Device: (\S+)/)?.[1]
}
const wifi = wifiDevice()
const options = selected ? lan.filter(item => item.address === selected)
  : lan.filter(({name}) => wifi ? name === wifi : !/^(utun|tun|tap|docker|bridge|veth|wg|tailscale)/i.test(name))
if (options.length !== 1) {
  throw new Error('请核对当前 Wi-Fi 网卡，必要时用第三个参数指定本机局域网 IP。候选 ' + JSON.stringify(lan))
}

// Use direct HTTP on numeric local addresses. Check HTML identity and its
// actual module, so a SPA fallback or an unrelated server does not pass.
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
for (const address of ['127.0.0.1', options[0].address]) {
  const base = 'http://' + address + ':' + port
  for (const [path, id] of [['/', 'root'], ['/ui.html', 'examples']]) {
    const html = await read(base + path, 'text/html')
    const entry = html.match(/<script[^>]+src="((?:\/src\/|\.\/assets\/)[^"]+)"/)?.[1]
    if (!html.includes('id="' + id + '"') || !html.includes('MULTIVERSE PAWS') || !entry) {
      throw new Error('请核对项目和端口 ' + base + path)
    }
    const js = await read(new URL(entry, base + path), 'javascript')
    if (!js.trim()) throw new Error('入口模块为空 ' + entry)
  }
  console.log(address === '127.0.0.1' ? '电脑' : '同 Wi-Fi 手机', base + '/ui.html' + section, base + '/')
}
