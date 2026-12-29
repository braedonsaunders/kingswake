// Squeeze whatever in dist gains from it, and write a hash manifest so the
// server can boot without re-hashing every file. Run by npm run build.
import {createHash} from 'node:crypto'
import {readdirSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import {join,extname,relative,sep} from 'node:path'
import {brotliCompressSync,constants} from 'node:zlib'
const root=process.env.DIST||new URL('../dist',import.meta.url).pathname,worth=new Set(['.js','.css','.html','.svg','.bin','.wasm','.json'])
const hashes={}
let from=0,to=0
for(const entry of readdirSync(root,{recursive:true,withFileTypes:true})){
 if(!entry.isFile()||entry.name.endsWith('.br')||entry.name.startsWith('.'))continue
 const path=join(entry.parentPath,entry.name),ext=extname(entry.name)
 const raw=readFileSync(path)
 hashes['/'+relative(root,path).split(sep).join('/')]=createHash('sha256').update(raw).digest('base64url').slice(0,10)
 if(!worth.has(ext)||raw.length<1200)continue
 const done=statSync(path+'.br',{throwIfNoEntry:false})
 if(done&&done.mtimeMs>=statSync(path).mtimeMs)continue
 const small=brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:raw.length>4e6?9:11,[constants.BROTLI_PARAM_LGWIN]:22,[constants.BROTLI_PARAM_SIZE_HINT]:raw.length}})
 if(small.length>raw.length*.93)continue
 writeFileSync(path+'.br',small);from+=raw.length;to+=small.length
}
writeFileSync(join(root,'.hashes.json'),JSON.stringify(hashes))
console.log((from/1e6).toFixed(1)+' MB pressed to '+(to/1e6).toFixed(1)+' MB ('+Object.keys(hashes).length+' hashed)')
