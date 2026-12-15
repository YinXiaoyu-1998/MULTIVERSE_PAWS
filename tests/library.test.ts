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

test('both entries consume the public library and styles', () => {
  for (const file of ['main.tsx', 'examples.tsx']) {
    const code = readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')
    const imports = ts.preProcessFile(code).importedFiles.map((ref) => ref.fileName)
    assert.ok(imports.includes('./ui'))
    assert.ok(imports.includes('./ui/styles.css'))
    if (file === 'examples.tsx')
      assert.deepEqual(
        imports.filter((s) => s.startsWith('.') && !s.startsWith('./ui')),
        ['./examples.css'],
      )
  }
})
