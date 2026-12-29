import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const root = 'dist'
const read = (file) => readFile(join(root, file), 'utf8')
async function inline(entry, output) {
  const html = await read(entry)
  const script = html.match(/<script [^>]*src="([^"]+\.js)"[^>]*><\/script>/)
  const link = html.match(/<link [^>]*href="([^"]+\.css)"[^>]*>/)
  assert(script && link, 'Expected one Vite JS and CSS entry')
  const code = await read(script[1])
  const styles = await read(link[1])
  const offline = html
    .replace(link[0], () => '<style>' + styles + '</style>')
    .replace(
      script[0],
      () => '<script type="module">' + code.replaceAll('</script', '<\\/script') + '</script>',
    )
  assert(!offline.includes('./assets/'), 'An external asset is still referenced')
  await writeFile(join(root, output), offline)
  return offline
}
await inline('index.html', 'StarPaws.html')
const library = await inline('ui.html', 'Components.html')
const profiles = library
  .replace('<html ', '<html data-profile-library ')
  .replace(/<title>.*?<\/title>/, '<title>五维卡面 · MULTIVERSE PAWS</title>')
await writeFile(join(root, 'Profiles.html'), profiles)
