// Squeeze whatever in dist gains from it, and write a hash manifest so the
// server can boot without re-hashing every file. Run by npm run build.
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readdirSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import {join,extname,relative,sep} from 'node:path'
import {availableParallelism} from 'node:os'
import {promisify} from 'node:util'
import {brotliCompress,constants} from 'node:zlib'
// One press for every core. The size of node's pool is read when it is first used.
const cores=availableParallelism(),brotli=promisify(brotliCompress);process.env.UV_THREADPOOL_SIZE=String(cores)
const root=process.env.DIST||new URL('../dist',import.meta.url).pathname,worth=new Set(['.js','.css','.html','.svg','.bin','.wasm','.json'])
// What was pressed before, in another place, keeps its hashes: KNOWN is that list.
const files=[],hashes=process.env.KNOWN?JSON.parse(readFileSync(process.env.KNOWN,'utf8')):{}
const nmDir=new URL('../node_modules',import.meta.url).pathname
const brCache=existsSync(nmDir)?join(nmDir,'.cache','kw-br'):null
if(brCache)mkdirSync(brCache,{recursive:true})
for(const entry of readdirSync(root,{recursive:true,withFileTypes:true})){
 if(!entry.isFile()||entry.name.endsWith('.br')||entry.name.startsWith('.'))continue
 const path=join(entry.parentPath,entry.name),key='/'+relative(root,path).split(sep).join('/')
 const raw=readFileSync(path)
 hashes[key]=createHash('sha256').update(raw).digest('base64url').slice(0,10)
 files.push({path,key,ext:extname(entry.name),raw})
}
// Point CSS url(/...) references at the immutable /v/<hash>/... paths so the
// browser shares the preloaded response and never revalidates on return visits.
for(const f of files){
 if(f.ext!=='.css')continue
 const text=f.raw.toString('utf8')
 const next=text.replace(/url\((['"]?)(\/[^)'"]+)\1\)/g,(m,q,p)=>{
  const h=hashes[p]
  return h?`url(${q}/v/${h}${p}${q})`:m
 })
 if(next===text)continue
 f.raw=Buffer.from(next,'utf8')
 writeFileSync(f.path,f.raw)
 hashes[f.key]=createHash('sha256').update(f.raw).digest('base64url').slice(0,10)
}
let from=0,to=0
async function press(f){
 if(!worth.has(f.ext)||f.raw.length<1200)return
 const done=statSync(f.path+'.br',{throwIfNoEntry:false})
 if(done&&done.mtimeMs>=statSync(f.path).mtimeMs)return
 const h=hashes[f.key]
 const cached=brCache?join(brCache,`${h}_${f.raw.length}.br`):null
 const skipMark=brCache?join(brCache,`${h}_${f.raw.length}.skip`):null
 if(skipMark&&existsSync(skipMark))return
 let small
 if(cached&&existsSync(cached)){
  small=readFileSync(cached)
 }else{
  small=await brotli(f.raw,{params:{[constants.BROTLI_PARAM_QUALITY]:f.raw.length>4e6?9:11,[constants.BROTLI_PARAM_LGWIN]:22,[constants.BROTLI_PARAM_SIZE_HINT]:f.raw.length}})
  if(small.length>f.raw.length*.93){if(skipMark)writeFileSync(skipMark,'');return}
  if(cached)writeFileSync(cached,small)
 }
 writeFileSync(f.path+'.br',small);from+=f.raw.length;to+=small.length
}
// The biggest first, so none of them is left to run alone at the end.
const queue=files.sort((a,b)=>b.raw.length-a.raw.length)[Symbol.iterator]()
await Promise.all(Array.from({length:cores},async()=>{for(const f of queue)await press(f)}))
writeFileSync(join(root,'.hashes.json'),JSON.stringify(hashes))
console.log((from/1e6).toFixed(1)+' MB pressed to '+(to/1e6).toFixed(1)+' MB ('+Object.keys(hashes).length+' hashed)')
