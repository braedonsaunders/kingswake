import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'

test('The game has no GLSL or shader chunk patches',()=>{
 const found=[]
 for(const file of readdirSync('src',{recursive:true})){
  const path=join('src',file)
  if(/\.(glsl|vert|frag)$/.test(file))found.push(path)
  if(!/\.[cm]?js$/.test(file))continue
  const source=readFileSync(path,'utf8')
  // tidyProgram only renames and drops declarations in WGSL that three has
  // finished (tests/tidyProgram.test.js); it may name those two fields.
  const text=path===join('src','webgpu','tidyProgram.js')?source.replace(/\bthis\.(vertex|fragment)Shader\b/g,''):source
  const match=/ShaderMaterial|onBeforeCompile|gl_FragColor|gl_Position|ShaderChunk|ShaderLib|\b(?:vertexShader|fragmentShader)\b/.exec(text)
  if(match)found.push(path+' contains '+match[0])
 }
 assert.deepEqual(found,[])
})

test('public/basis transcoder matches installed three version', () => {
 for (const f of ['basis_transcoder.js', 'basis_transcoder.wasm']) {
  const pub = readFileSync(join('public/basis', f))
  const pkg = readFileSync(join('node_modules/three/examples/jsm/libs/basis', f))
  assert.ok(pub.equals(pkg), `public/basis/${f} differs from installed three`)
 }
})
