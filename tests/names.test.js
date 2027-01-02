// Every name a file uses has to come from somewhere. A build does not notice a
// missing import, and the page only finds out when a player gets there.
import {test} from 'node:test'
import {roadsideKeys} from './roadsideKeys.js'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {parseAst} from 'rollup/parseAst'
const known=new Set(Object.getOwnPropertyNames(globalThis).concat('window document navigator location localStorage sessionStorage history requestAnimationFrame cancelAnimationFrame Image Audio AudioContext OfflineAudioContext HTMLElement Element Node screen innerWidth innerHeight devicePixelRatio matchMedia getComputedStyle Worker self OffscreenCanvas createImageBitmap ImageData GPUBufferUsage GPUTextureUsage GPUShaderStage GPUMapMode ResizeObserver MutationObserver IntersectionObserver PointerEvent KeyboardEvent MouseEvent addEventListener removeEventListener indexedDB alert confirm prompt arguments undefined PerformanceObserver Option visualViewport FileReader CSS Path2D DOMParser DOMMatrix speechSynthesis MediaRecorder caches parent top scrollTo focus HTMLCanvasElement HTMLInputElement XMLHttpRequest requestIdleCallback cancelIdleCallback scheduler WheelEvent NodeFilter WorkerGlobalScope isSecureContext postMessage'.split(' ')))
const files=['src','server','shared'].flatMap(d=>readdirSync(new URL('../'+d,import.meta.url),{recursive:true}).filter(f=>/\.js$/.test(f)).map(f=>d+'/'+f))
// The one place a traveller can see a machine from another age. Dialogue
// outside the visions, including hints about them, stays in our own age.
function veilSight(f,ast){
 if(f==='shared/echoes.js')return ast.body.find(n=>n.declaration?.declarations?.[0].id.name==='echoes').end
 return ['src/echoTown.js','src/echoScenes.js','shared/echoSpots.js'].includes(f)?Infinity:0
}
const gone=/\b(?:keith[’']s bay|lavigne|sturgeon falls|warren(?! bay)|la vase(?! river)|no[eë]lville|deux[- ]rives|bellows fork|highways?|railways?|railroads?|locomotives?|boxcars?|cabooses?|handcars?|brakem[ae]n|steamers?|steamboats?|steamships?|side[- ]wheelers?|paddle[- ]?wheelers?|rail[- ](?:shed|spur|grease|courier|contract|letters)|gandy[- ]dancers?|flatcars?|track spikes?|railm[ae]n|stationmasters?|bicycles?|semaphores?|flagm[ae]n|diners?|s\.s\. monarch|trains?|airports?|platform tickets?|motor\w*|roadsters?|automobiles?|cars?|tractors?|trucks?|planes?|float[ -]?planes?|aeroplanes?|airplanes?|seaplanes?|aircraft|airfields?|hangars?|aerodromes?|fly over the lake|telegraph\w*|telephon\w*|electric\w*|photos?|photograph\w*|postcards?|tins?|rubber|concrete|galvanized|gasoline|diesel|asphalt|boaters?|bowlers?|flat caps?|top hats?|circus|19\d\ds?)\b/i
// Only literal internal identifiers. Continue checking titles, labels and dialogue.
const roadKeys=new Set(['tin-grind','ballot-tin','noelville-fair-ground'])
for(const [place,people,jobs,actions,finds,flags] of roadsideKeys){
 for(const id of [place,...people.map(id=>place+'.'+id),...jobs,...actions,...finds,...flags])roadKeys.add(id)
}
function checkWords(f,n){
 const s=n.type==='Literal'?n.value:n.type==='TemplateElement'?n.value.cooked:null
 if(typeof s!=='string'||s.includes('struct Camera {')||!gone.test(s))return
 // Keep real bays and falls, family names, roadside keys and the joiner’s plane.
 if(roadKeys.has(s)&&/^(shared\/(settle\/|keeps\.)|src\/(settle\/|wonders\/))/.test(f))return
 if(f==='shared/wonders.js'&&!gone.test(s.replace(/^(tin-dipper|highway-69-toll-arch|trestle-handcar)\|/gm,'|')))return
 // Asset keys shared with the history visions and dwarven forge boats.
 if(s==='steamer'&&(f==='src/echoes.js'||f==='src/audioDirector.js'))return
 if(f==='server/pair.js'&&s==='trestle-handcar-won')return
 if(f==='src/woodlandFloor.js'&&s==='train coast detailWindow calm')return
 if(f==='shared/ladder.js'&&s==='Krell tin')return // a metal, not a can
 if(f==='shared/quayRooms.js'&&!gone.test(s.replace('banks of the La Vase','')))return
 if(s==='warren'&&(f==='shared/flight.js'||f==='shared/resources.js'))return
 if(f==='shared/afloat.js'&&!gone.test(s.replace('From La Vase to the French River','')))return
 if(f==='shared/galleyLife.js'&&!gone.test(s.replace('carry at La Vase','')))return
 if(!gone.test(s.replace(/baggage train|space for the train|fish to train|Train with the spade/g,'')))return
 if((f==='shared/gazetteer.js'&&s==='Keith’s Bay')||(f==='shared/rapids.js'&&s==='Sturgeon Falls')||(f==='shared/quebec.js'&&s==='Lavigne'))return
 if((f==='shared/quayRooms.js'||f==='src/quayTrades.js')&&!gone.test(s.replaceAll('plane','')))return
 if(s==='tin'&&f==='shared/caves/tally.js')return
 if(s==='plane'||!gone.test(s.replaceAll('Vanna Tin','')))return
 return f+' '+s.slice(Math.max(0,s.search(gone)-28),s.search(gone)+42)
}
test('every name is declared and the other age stays behind the veil',()=>{
 const lost=[],words=[]
 assert.ok(files.length>200)
 for(const f of files){const src=readFileSync(new URL('../'+f,import.meta.url),'utf8'),ast=parseAst(src),bad=new Map,visionEnd=veilSight(f,ast)
 const decl=new Set
 const pat=(n)=>{if(!n)return;if(n.type==='Identifier')decl.add(n.name);else if(n.type==='ObjectPattern')n.properties.forEach(p=>pat(p.value||p.argument));else if(n.type==='ArrayPattern')n.elements.forEach(pat);else if(n.type==='AssignmentPattern')pat(n.left);else if(n.type==='RestElement')pat(n.argument)}
 const uses=[]
 const go=(n,p,key)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(m=>go(m,p,key));if(!n.type)return
  if(n.start>=visionEnd&&!(f==='shared/echoes.js'&&key==='key')){const badLine=checkWords(f,n);if(badLine)words.push(badLine)}
  if(n.type==='VariableDeclarator')pat(n.id);if(/Function/.test(n.type)){n.params.forEach(pat);if(n.id)decl.add(n.id.name)}if(/^Class/.test(n.type)&&n.id)decl.add(n.id.name);if(n.type==='CatchClause')pat(n.param);if(/^Import.*Specifier$/.test(n.type)){decl.add(n.local.name);return}
  if(n.type==='Identifier'&&!(p.type==='MemberExpression'&&key==='property'&&!p.computed)&&!(p.type==='Property'&&key==='key'&&!p.computed)&&!/^Export|Label|Break|Continue|MethodDef|PropertyDef|MetaProp/.test(p.type))uses.push([n.name,n.start])
  for(const k in n)if(k!=='type')go(n[k],n,k)}
 go(ast,{type:''},'')
 for(const [name,at] of uses)if(!decl.has(name)&&!known.has(name)&&!bad.has(name))bad.set(name,src.slice(0,at).split('\n').length)
 for(const [n,l] of bad)lost.push(f+':'+l+' '+n)
}
 // Some shouts have no written line in the game. Their captions live with the recording.
 const {barks}=JSON.parse(readFileSync(new URL('../public/sound/voice/index.json',import.meta.url)))
 for(const events of Object.values(barks))for(const clips of Object.values(events)){
  for(const [name,,line] of clips)if(gone.test(line.replace('From La Vase to the French River','')))words.push(name+' '+line)
 }
 assert.deepEqual(lost,[])
 assert.deepEqual(words,[])
})
