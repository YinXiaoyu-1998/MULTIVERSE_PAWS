import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import ts from 'typescript'

test('shared UI imports only local components, React and icons', () => {
  const root = new URL('../src/ui/', import.meta.url)
  for (const file of readdirSync(root)) {
    if (!/\.tsx?$/.test(file)) continue
    const code = readFileSync(new URL(file, root), 'utf8')
    const imports = ts.preProcessFile(code).importedFiles
    for (const dependency of imports) {
      assert.match(
        dependency.fileName,
        /^(?:\.\/[\w.-]+|react|lucide-react)$/,
        file + ' depends on ' + dependency.fileName,
      )
    }
    assert.doesNotMatch(code, /\b(?:localStorage|sessionStorage)\b/)
  }
})

test('both entries consume the public library and styles without loading game data in previews', () => {
  function imports(file: string) {
    const code = readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')
    return ts
      .preProcessFile(code)
      .importedFiles.map((ref) => ref.fileName)
      .filter((s) => s.startsWith('.'))
  }
  assert.ok(imports('main.tsx').includes('./ui'))
  assert.ok(imports('main.tsx').includes('./ui/styles.css'))
  assert.deepEqual(imports('preview.tsx'), ['./examples', './ui/styles.css', './examples.css'])
  assert.deepEqual(imports('examples.tsx'), ['./ui', './PortraitGallery'])
  assert.deepEqual(imports('PortraitGallery.tsx'), [
    './ui',
    './art/musashi',
    './art/washington',
    './art/portraitPixels',
  ])
})
