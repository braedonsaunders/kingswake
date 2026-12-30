import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'
import * as T from 'three'

// Snapshot pristine Three.js shader chunks and built-in shaders BEFORE src/light.js mutates them.
const stockChunk = {...T.ShaderChunk}
const stockShaders = Object.values(T.ShaderLib).flatMap(s => [s.vertexShader, s.fragmentShader])

// Walk src/ recursively for all JS files.
function walk(dir) {
 const out = []
 for (const ent of readdirSync(dir, {withFileTypes: true})) {
  const p = join(dir, ent.name)
  if (ent.isDirectory()) out.push(...walk(p))
  else if (ent.name.endsWith('.js')) out.push(p)
 }
 return out
}

// Anchors that target code previously injected by the same file (not Three.js built-in shaders).
const SELF_INJECTED = new Set([
 'PANE',                      // src/glazing.js template placeholder
 'vTrait.y*vec3(2.6',         // src/props.js chained onBeforeCompile
 'diffuseColor.rgb*=goods.rgb;', // src/props.js chained onBeforeCompile
 'mvPosition.xyz+=bend;',     // src/woodlandWind.js chained onBeforeCompile
])

test('every shader replace anchor in src/ matches three.js ShaderLib or ShaderChunk', async () => {
 const files = walk('src')
 let checkedFiles = 0, checkedAnchors = 0
 const missing = []

 for (const file of files) {
  const txt = readFileSync(file, 'utf8')
  if (!/onBeforeCompile|ShaderChunk|ShaderLib/.test(txt)) continue
  checkedFiles++

  // 1. Direct ShaderChunk.<name>.replace('<anchor>', ...) calls
  for (const m of txt.matchAll(/ShaderChunk\.([a-zA-Z0-9_]+)\s*\.replace\(\s*(['"`])((?:\\.|(?!\2)[^\\])*?)\2/g)) {
   const [, chunkName, , anchor] = m
   checkedAnchors++
   if (!stockChunk[chunkName]) {
    missing.push(`${file}: missing ShaderChunk.${chunkName}`)
   } else if (!stockChunk[chunkName].includes(anchor)) {
    missing.push(`${file}: ShaderChunk.${chunkName} no longer contains ${JSON.stringify(anchor)}`)
   }
  }

  // 2. Direct ShaderChunk.<name>.indexOf('<anchor>') calls (e.g. src/optics.js)
  for (const m of txt.matchAll(/ShaderChunk\.([a-zA-Z0-9_]+)\.indexOf\(\s*(['"`])((?:\\.|(?!\2)[^\\])*?)\2/g)) {
   const [, chunkName, , anchor] = m
   checkedAnchors++
   if (!stockChunk[chunkName]?.includes(anchor)) {
    missing.push(`${file}: ShaderChunk.${chunkName}.indexOf(${JSON.stringify(anchor)}) no longer matches`)
   }
  }

  // 3. Built-in shader .replace('<anchor>', ...) calls inside onBeforeCompile
  // Match both #include <chunk> and exact code snippets (like void main() {)
  const inCompile = txt.includes('onBeforeCompile')
  if (inCompile) {
   for (const m of txt.matchAll(/(?:Shader|shader|s)\.(?:vertexShader|fragmentShader)[\s\S]{0,1200}?\.replace\(\s*(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g)) {
    const anchor = m[2]
    if (SELF_INJECTED.has(anchor) || anchor.length < 4) continue
    // Only check anchors that look like GLSL includes, declarations, or Three.js statements
    if (!anchor.startsWith('#include <') && anchor !== 'void main() {') continue
    checkedAnchors++
    const found = stockShaders.some(src => src.includes(anchor))
    if (!found) missing.push(`${file}: no built-in ShaderLib contains ${JSON.stringify(anchor)}`)
   }
   // Also catch chained .replace('#include <...>', ...) beyond the first replace in a chain
   for (const m of txt.matchAll(/\.replace\(\s*(['"`])(#include <[a-zA-Z0-9_]+>)\1/g)) {
    const anchor = m[2]
    checkedAnchors++
    const chunkName = anchor.slice('#include <'.length, -1)
    if (!stockChunk[chunkName]) {
     missing.push(`${file}: chunk ${chunkName} (from ${anchor}) missing from ShaderChunk`)
    } else if (!stockShaders.some(src => src.includes(anchor))) {
     missing.push(`${file}: no built-in ShaderLib includes ${anchor}`)
    }
   }
  }
 }

 assert.ok(checkedFiles >= 45, `expected >= 45 shader-patching files, scanned ${checkedFiles}`)
 assert.ok(checkedAnchors >= 100, `expected >= 100 checked anchors, checked ${checkedAnchors}`)
 assert.deepEqual(missing, [], 'Broken shader anchors:\n' + missing.join('\n'))
})

test('src/light.js patches every Three.js ShaderChunk cleanly without missing anchors', async () => {
 await assert.doesNotReject(() => import('../src/light.js'))
 // Confirm our PCF shadow override actually landed on the sampler2DShadow branch, not VSM.
 assert.ok(T.ShaderChunk.shadowmap_pars_fragment.includes('float kwStockShadow( sampler2DShadow shadowMap'))
 // Confirm r188 unsheltered HemisphereLight specular is zeroed in favor of kwDome.
 assert.ok(!T.ShaderChunk.lights_fragment_begin.includes('vec3 radiance = getIndirectLightRadiance('))
})

test('public/basis transcoder matches installed three version', () => {
 for (const f of ['basis_transcoder.js', 'basis_transcoder.wasm']) {
  const pub = readFileSync(join('public/basis', f))
  const pkg = readFileSync(join('node_modules/three/examples/jsm/libs/basis', f))
  assert.ok(pub.equals(pkg), `public/basis/${f} differs from installed three`)
 }
})
