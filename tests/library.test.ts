import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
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

test('both entries consume the public library and styles without loading draws or saves in previews', () => {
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
  assert.deepEqual(imports('previewCards.ts'), ['./art/portraits', './ui'])
  assert.ok(imports('examples.tsx').includes('./ui'))
  // Preview may consume the accepted prints and card metadata, never the
  // runtime drawing or collection modules, even through nested imports.
  const root = fileURLToPath(new URL('../src/', import.meta.url))
  const visited = new Set<string>()
  function visit(path: string) {
    if (visited.has(path)) return
    visited.add(path)
    const source = readFileSync(path, 'utf8')
    assert.doesNotMatch(source, /\b(?:localStorage|sessionStorage)\b/, path)
    for (const { fileName } of ts.preProcessFile(source).importedFiles) {
      if (!fileName.startsWith('.') || fileName.endsWith('.css')) continue
      const resolved = ts.resolveModuleName(fileName, path, {
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        jsx: ts.JsxEmit.ReactJSX,
      }, ts.sys).resolvedModule
      assert.ok(resolved, fileName + ' in ' + path)
      visit(resolved.resolvedFileName)
    }
  }
  visit(root + 'preview.tsx')
  assert.ok(visited.has(root + 'editions.ts'))
  assert.ok(visited.has(root + 'ProfileFace.tsx'))
  assert.ok(visited.has(root + 'cardProfiles.ts'))
  for (const file of ['game.ts', 'collection.ts', 'main.tsx']) {
    assert.equal(visited.has(root + file), false, file)
  }
  assert.deepEqual(imports('PortraitStudy.tsx'), ['./ui', './art/portraitPixels', './art/portraits', './previewCards', './editions', './ProfileFace'])
})
