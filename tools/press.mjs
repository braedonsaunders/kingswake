// Squeeze whatever in dist gains from it. The server hands out the .br
// beside a file when the browser takes brotli. Run by npm run build.
import {readdirSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import {join,extname} from 'node:path'
import {brotliCompressSync,constants} from 'node:zlib'
const root=process.env.DIST||new URL('../dist',import.meta.url).pathname,worth=new Set(['.js','.css','.html','.svg','.bin','.wasm','.json'])
let from=0,to=0
for(const entry of readdirSync(root,{recursive:true,withFileTypes:true})){
 if(!entry.isFile()||!worth.has(extname(entry.name)))continue
 const path=join(entry.parentPath,entry.name),done=statSync(path+'.br',{throwIfNoEntry:false})
 if(done&&done.mtimeMs>=statSync(path).mtimeMs)continue
 const raw=readFileSync(path)
 if(raw.length<1200)continue
 const small=brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:raw.length>4e6?9:11,[constants.BROTLI_PARAM_LGWIN]:22,[constants.BROTLI_PARAM_SIZE_HINT]:raw.length}})
 if(small.length>raw.length*.93)continue
 writeFileSync(path+'.br',small);from+=raw.length;to+=small.length
}
console.log((from/1e6).toFixed(1)+' MB pressed to '+(to/1e6).toFixed(1)+' MB')
