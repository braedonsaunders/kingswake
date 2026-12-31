// Every name a file uses has to come from somewhere. A build does not notice a
// missing import, and the page only finds out when a player gets there.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {parseAst} from 'rollup/parseAst'
const known=new Set(Object.getOwnPropertyNames(globalThis).concat('window document navigator location localStorage sessionStorage history requestAnimationFrame cancelAnimationFrame Image Audio AudioContext OfflineAudioContext HTMLElement Element Node screen innerWidth innerHeight devicePixelRatio matchMedia getComputedStyle Worker self OffscreenCanvas createImageBitmap ImageData GPUBufferUsage GPUTextureUsage GPUShaderStage GPUMapMode ResizeObserver MutationObserver IntersectionObserver PointerEvent KeyboardEvent MouseEvent addEventListener removeEventListener indexedDB alert confirm prompt arguments undefined PerformanceObserver Option visualViewport FileReader CSS Path2D DOMParser DOMMatrix speechSynthesis MediaRecorder caches parent top scrollTo focus HTMLCanvasElement HTMLInputElement XMLHttpRequest requestIdleCallback cancelIdleCallback scheduler WheelEvent NodeFilter WorkerGlobalScope isSecureContext postMessage'.split(' ')))
const files=['src','server','shared'].flatMap(d=>readdirSync(new URL('../'+d,import.meta.url),{recursive:true}).filter(f=>/\.js$/.test(f)).map(f=>d+'/'+f))
test('no file uses a name it never declared or imported',()=>{
 const lost=[]
 assert.ok(files.length>200)
 for(const f of files){const src=readFileSync(new URL('../'+f,import.meta.url),'utf8'),ast=parseAst(src),bad=new Map
 const decl=new Set
 const pat=(n)=>{if(!n)return;if(n.type==='Identifier')decl.add(n.name);else if(n.type==='ObjectPattern')n.properties.forEach(p=>pat(p.value||p.argument));else if(n.type==='ArrayPattern')n.elements.forEach(pat);else if(n.type==='AssignmentPattern')pat(n.left);else if(n.type==='RestElement')pat(n.argument)}
 const uses=[]
 const go=(n,p,key)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(m=>go(m,p,key));if(!n.type)return
  if(n.type==='VariableDeclarator')pat(n.id);if(/Function/.test(n.type)){n.params.forEach(pat);if(n.id)decl.add(n.id.name)}if(/^Class/.test(n.type)&&n.id)decl.add(n.id.name);if(n.type==='CatchClause')pat(n.param);if(/^Import.*Specifier$/.test(n.type)){decl.add(n.local.name);return}
  if(n.type==='Identifier'&&!(p.type==='MemberExpression'&&key==='property'&&!p.computed)&&!(p.type==='Property'&&key==='key'&&!p.computed)&&!/^Export|Label|Break|Continue|MethodDef|PropertyDef|MetaProp/.test(p.type))uses.push([n.name,n.start])
  for(const k in n)if(k!=='type')go(n[k],n,k)}
 go(ast,{type:''},'')
 for(const [name,at] of uses)if(!decl.has(name)&&!known.has(name)&&!bad.has(name))bad.set(name,src.slice(0,at).split('\n').length)
 for(const [n,l] of bad)lost.push(f+':'+l+' '+n)
}
 assert.deepEqual(lost,[])
})
