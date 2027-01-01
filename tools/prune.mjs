// What the game no longer uses: modules nothing loads, exports nobody asks for,
// imports and top-level names nobody mentions.
//   node tools/prune.mjs          lists it
//   node tools/prune.mjs --fix    takes out what can go without being looked at
// Something with a side effect is only listed. tests/prune.test.js keeps the list empty.
import {readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs'
import {dirname,join,relative,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseAst} from 'rollup/parseAst'

const home=fileURLToPath(new URL('..',import.meta.url))
const ours=['src','shared','server'],around=['tests','tools','deploy']
const scripts=d=>existsSync(d)?readdirSync(d,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()&&/\.m?js$/.test(e.name)).map(e=>join(e.parentPath,e.name)):[]
const config=()=>readdirSync(home).filter(f=>/\.m?js$/.test(f)).map(f=>join(home,f))
const isNode=n=>n&&typeof n==='object'&&typeof n.type==='string'
const kids=(n,see)=>{for(const k in n){const v=n[k];if(Array.isArray(v)){for(const o of v)if(isNode(o))see(o,k)}else if(isNode(v))see(v,k)}}
const path=(from,to)=>typeof to!=='string'||!/\.m?js(\?|$)/.test(to)?null:to.startsWith('/')?join(home,to):to.startsWith('.')?resolve(dirname(from),to.split('?')[0]):null

// The names a pattern binds, each with the piece of text that binds it.
function bound(p,out=[]){
 if(p.type==='Identifier')out.push({name:p.name,at:p})
 else if(p.type==='ObjectPattern')for(const q of p.properties)bound(q.type==='RestElement'?q.argument:q.value,out)
 else if(p.type==='ArrayPattern')for(const q of p.elements)q&&bound(q,out)
 else if(p.type==='AssignmentPattern')bound(p.left,out)
 else if(p.type==='RestElement')bound(p.argument,out)
 return out
}

const plainCalls=/^(Object|Math|Number|String|Array|JSON|Symbol)$/,plainMakes=/^(Set|Map|WeakMap|WeakSet|Float32Array|Float64Array|Uint8Array|Uint16Array|Uint32Array|Int32Array|Int16Array|Int8Array|RegExp|Array|TextDecoder|TextEncoder)$/
const plainAsks=/^(map|filter|find|findIndex|flat|flatMap|slice|concat|join|split|includes|indexOf|keys|values|entries|reduce|at|some|every|toUpperCase|toLowerCase|replace|trim)$/
// Can this value be left out without anybody noticing?
function plain(n){
 if(!n)return true
 if(/^(ArrowFunctionExpression|FunctionExpression|FunctionDeclaration)$/.test(n.type))return true
 if(/^(AssignmentExpression|UpdateExpression|AwaitExpression|ImportExpression|TaggedTemplateExpression|YieldExpression)$/.test(n.type))return false
 if(n.type==='CallExpression'){
  const c=n.callee
  const ok=c.type==='MemberExpression'&&!c.computed&&(c.object.type==='Identifier'&&plainCalls.test(c.object.name)&&c.property.name!=='assign'||plainAsks.test(c.property.name))||c.type==='Identifier'&&/^(String|Number|Boolean)$/.test(c.name)
  if(!ok)return false
 }
 if(n.type==='NewExpression'&&!(n.callee.type==='Identifier'&&plainMakes.test(n.callee.name)))return false
 let ok=true
 kids(n,o=>{ok&&=plain(o)})
 return ok
}

function read(file){
 const text=readFileSync(file,'utf8'),ast=parseAst(text.replace(/^#!.*/,s=>' '.repeat(s.length))),said=[],loads=[],imports=[],names=[],gives=[]
 const walk=(n,key,up)=>{
  if(n.type==='ImportDeclaration')return
  if(n.type==='Identifier'){said.push([n.name,n.start]);return}
  if(n.type==='ImportExpression'){const to=path(file,n.source.value);if(to)loads.push(to)}
  if(n.type==='NewExpression'&&n.callee.name==='URL'){const to=path(file,n.arguments[0]?.value);if(to)loads.push(to)}
  kids(n,(o,k)=>{
   if(k==='property'&&n.type==='MemberExpression'&&!n.computed)return
   if(k==='key'&&!n.computed&&/^(Property|MethodDefinition|PropertyDefinition)$/.test(n.type))return
   if(k==='exported'||k==='local'&&n.type==='ExportSpecifier'&&up?.source)return
   if(/Statement$/.test(n.type)&&k==='label')return
   walk(o,k,n)
  })
 }
 walk(ast)
 const declare=(d,out)=>{
  if(!d)return
  if(d.type==='VariableDeclaration')for(const one of d.declarations)for(const b of bound(one.id))names.push({...b,whole:one,group:d,export:out,plain:one.id.type==='Identifier'?plain(one.init):plain(one.init),pattern:one.id.type!=='Identifier'&&one.id})
  else if(d.id)names.push({name:d.id.name,at:d.id,whole:d,group:d,export:out,plain:d.type!=='ClassDeclaration'||!d.body.body.some(b=>b.static||b.type==='StaticBlock')})
 }
 for(const n of ast.body){
  if(n.type==='ImportDeclaration')imports.push({node:n,to:path(file,n.source.value),from:n.source.value,names:n.specifiers.map(s=>({node:s,local:s.local.name,name:s.type==='ImportNamespaceSpecifier'?'*':s.type==='ImportDefaultSpecifier'?'default':s.imported.name??s.imported.value}))})
  else if(n.type==='ExportAllDeclaration')imports.push({node:n,to:path(file,n.source.value),all:true,names:[]})
  else if(n.type==='ExportNamedDeclaration'){
   if(n.declaration)declare(n.declaration,n)
   const to=n.source&&path(file,n.source.value)
   if(n.source)imports.push({node:n,to,again:true,names:n.specifiers.map(s=>({node:s,local:null,name:s.local.name}))})
   for(const s of n.specifiers)gives.push({name:s.exported.name,local:n.source?null:s.local.name,node:s,list:n})
  }else if(n.type==='VariableDeclaration'||/^(Function|Class)Declaration$/.test(n.type))declare(n)
 }
 const words=new Set(text.match(/[\w$]+/g))
 return {file,text,ast,said,loads,imports,names,gives,words}
}

export function look(){
 const book=new Map()
 for(const f of [...ours,...around].flatMap(d=>scripts(join(home,d))).concat(config()))book.set(f,read(f))
 const html=readFileSync(join(home,'index.html'),'utf8')
 const starts=[...html.matchAll(/src="\/([^"]+\.js)"/g)].map(m=>join(home,m[1])).concat(join(home,'server/index.js'))
 // A module the build writes can ask for ours too.
 for(const s of book.get(join(home,'tools/streamPlugin.mjs')).text.matchAll(/from '(\/src\/[^']+)'/g))starts.push(join(home,s[1]))
 const mine=f=>ours.includes(relative(home,f).split('/')[0])
 const game=new Set(),line=[...starts]
 while(line.length){const f=line.pop(),m=book.get(f);if(!m||game.has(f))continue;game.add(f);line.push(...m.loads,...m.imports.map(i=>i.to).filter(Boolean))}
 // Who asks a module for what. A module loaded while playing is asked by name anywhere.
 const asked=new Map(),open=new Map()
 const ask=(to,name,by)=>{let m=asked.get(to);m||asked.set(to,m=new Map());m.has(name)||m.set(name,new Set());m.get(name).add(by)}
 for(const m of book.values()){
  for(const to of m.loads)open.set(to,(open.get(to)||[]).concat(m.file))
  for(const i of m.imports)if(i.to){for(const n of i.names)n.name==='*'?open.set(i.to,(open.get(i.to)||[]).concat(m.file)):ask(i.to,n.name,m.file);if(i.all)open.set(i.to,(open.get(i.to)||[]).concat(m.file))}
 }
 const asker=(f,name)=>{const by=new Set(asked.get(f)?.get(name));if(open.has(f))for(const m of book.values())if(m.file!==f&&m.words.has(name))by.add(m.file);return [...by]}
 const found=[],say=(m,kind,name,o={})=>found.push({file:relative(home,m.file),kind,name,...o})
 for(const m of book.values()){
  if(mine(m.file)&&!game.has(m.file))say(m,'module','',{by:[...book.values()].filter(o=>o.loads.includes(m.file)||o.imports.some(i=>i.to===m.file)).map(o=>relative(home,o.file))})
  const count=new Map();for(const [n,at] of m.said)count.has(n)?count.get(n).push(at):count.set(n,[at])
  const used=(name,a,b)=>(count.get(name)||[]).some(at=>at<a||at>=b)
  for(const i of m.imports)if(!i.again)for(const n of i.names)if(!count.has(n.local))say(m,'import',n.local,{i,n,last:i.to&&i.names.length===1&&![...book.values()].some(o=>o!==m&&game.has(o.file)&&o.imports.some(j=>j.to===i.to))})
  for(const n of m.names){
   const inside=used(n.name,n.pattern?n.at.start:n.whole.start,n.pattern?n.at.end:n.whole.end)
   const by=n.export?asker(m.file,n.name):[]
   if(n.export&&!by.length)say(m,inside?'word':'name',n.name,{n})
   else if(!n.export&&!inside)say(m,'name',n.name,{n})
   else if(n.export&&!inside&&mine(m.file)&&!by.some(mine))say(m,'tests',n.name,{by:by.map(f=>relative(home,f))})
  }
  for(const g of m.gives)if(!asker(m.file,g.name).length)say(m,'again',g.name,{g})
 }
 return {found,book,game}
}

// Cuts in one file, from the end so that the places stay right.
function cut(m,list){
 let t=m.text
 const cuts=[]
 const whole=(a,b)=>{ // a statement, with the lines of comment that are only about it
  while(a>0&&t[a-1]===' ')a--
  while(t[b]===';'||t[b]===' ')b++
  const own=(a===0||t[a-1]==='\n')&&(b>=t.length||t[b]==='\n'||t.startsWith('//',b))
  if(own){
   if(t.startsWith('//',b))while(b<t.length&&t[b]!=='\n')b++
   b++
   const next=t.slice(b).split('\n',1)[0]
   if(!next||/^(\/\/|\/\*)/.test(next)||b>=t.length)for(;;){const s=t.lastIndexOf('\n',a-2)+1;if(a<2||!/^\/\/(?!\s*eslint)/.test(t.slice(s,a)))break;a=s}
  }
  cuts.push([a,b,''])
 }
 const part=(all,gone,node,text)=>{const left=all.filter(o=>!gone.has(o));cuts.push([node.start,node.end,text(left)])}
 const byImport=Map.groupBy(list.filter(f=>f.kind==='import'),f=>f.i)
 for(const [i,l] of byImport){
  const gone=new Set(l.map(f=>f.n)),left=i.names.filter(n=>!gone.has(n))
  if(!left.length){whole(i.node.start,i.node.end);continue}
  const named=left.filter(n=>n.node.type==='ImportSpecifier').map(n=>t.slice(n.node.start,n.node.end)),other=left.filter(n=>n.node.type!=='ImportSpecifier').map(n=>t.slice(n.node.start,n.node.end))
  const semi=t[i.node.end-1]===';'?';':''
  cuts.push([i.node.start,i.node.end,`import ${[...other,...named.length?[`{${named.join(',')}}`]:[]].join(',')} from ${t.slice(i.node.source.start,i.node.source.end)}${semi}`])
 }
 for(const [node,l] of Map.groupBy(list.filter(f=>f.kind==='again'),f=>f.g.list)){
  const gone=new Set(l.map(f=>f.g.node)),left=node.specifiers.filter(s=>!gone.has(s))
  if(!left.length)whole(node.start,node.end)
  else cuts.push([node.start,node.end,`export {${left.map(s=>t.slice(s.start,s.end)).join(',')}}${node.source?' from '+t.slice(node.source.start,node.source.end):''}`])
 }
 const names=list.filter(f=>f.kind==='name')
 for(const [group,l] of Map.groupBy(names,f=>f.n.group)){
  const out=l[0].n.export||group
  if(group.type!=='VariableDeclaration'){whole(out.start,out.end);continue}
  const text=group.declarations.map(d=>{
   const gone=l.filter(f=>f.n.whole===d)
   if(!gone.length)return t.slice(d.start,d.end)
   if(d.id.type==='Identifier')return ''
   if(d.id.type==='ArrayPattern'){const s=d.id.elements.map(e=>e&&!gone.some(f=>f.n.at.start>=e.start&&f.n.at.end<=e.end)?t.slice(e.start,e.end):'');while(s.length&&!s.at(-1))s.pop();return s.length?`[${s.join(',')}]=${t.slice(d.init.start,d.init.end)}`:''}
   const left=d.id.properties.filter(p=>!gone.some(f=>f.n.at.start>=p.start&&f.n.at.end<=p.end))
   return left.length?`{${left.map(p=>t.slice(p.start,p.end)).join(',')}}=${t.slice(d.init.start,d.init.end)}`:''
  }).filter(Boolean)
  if(!text.length){whole(out.start,out.end);continue}
  const semi=t[group.end-1]===';'?';':''
  cuts.push([group.start,group.end,`${group.kind} ${text.join(',')}${semi}`])
 }
 // Used at home only: not for others to ask for. A declaration is opened or closed as one.
 const shut=Map.groupBy(list.filter(f=>f.kind==='word'),f=>f.n.export)
 for(const [e,l] of shut){
  const all=m.names.filter(n=>n.export===e)
  if(l.length===all.length){cuts.push([e.start,e.declaration.start,'']);continue}
  // Some of a row are asked for and some are not: the row is divided, in its order.
  const d=e.declaration,runs=[]
  for(const one of d.declarations){
   const mine=all.filter(n=>n.whole===one),own=mine.every(n=>l.some(f=>f.n===n))
   if(!own&&mine.some(n=>l.some(f=>f.n===n))){runs.length=0;break}
   runs.at(-1)?.own===own?runs.at(-1).text.push(t.slice(one.start,one.end)):runs.push({own,text:[t.slice(one.start,one.end)]})
  }
  if(runs.length&&!names.some(f=>f.n.export===e))cuts.push([e.start,e.end,runs.map(r=>`${r.own?'':'export '}${d.kind} ${r.text.join(',')}`).join('\n')])
 }
 cuts.sort((a,b)=>b[0]-a[0]||b[1]-a[1])
 let low=Infinity
 for(const [a,b,s] of cuts){if(b>low)continue;t=t.slice(0,a)+s+t.slice(b);low=a}
 t=t.replace(/\n{3,}/g,'\n\n').replace(/^\n+/,'').replace(/\n+$/,'\n')
 if(t===m.text)return false
 parseAst(t.replace(/^#!.*/,''))
 writeFileSync(m.file,t)
 return true
}

const sure=f=>f.kind==='import'?!f.last:f.kind==='name'?f.n.plain&&!(f.n.pattern?.type==='ObjectPattern'&&f.n.pattern.properties.some(p=>p.type==='RestElement')):f.kind==='word'||f.kind==='again'
if(process.argv[1]===fileURLToPath(import.meta.url)){
 if(process.argv.includes('--fix'))for(let turn=1;turn<40;turn++){
  const {found,book}=look(),by=Map.groupBy(found.filter(sure),f=>f.file);let n=0
  for(const [file,l] of by)if(cut(book.get(join(home,file)),l))n++
  console.log(`turn ${turn}: ${n} files`)
  if(!n)break
 }
 const {found,game}=look()
 console.log(`${game.size} modules in the game`)
 for(const [kind,l] of Map.groupBy(found,f=>f.kind)){console.log(`\n${kind}: ${l.length}`);for(const f of l)console.log(' ',f.file,f.name,f.by?'<- '+f.by.slice(0,3).join(' '):'')}
}
