// The same surface with fewer corners, every one of them a corner it had before.
// Reads and writes plain numbers: see fewer() in heads.py. The simplifier is
// meshoptimizer's (MIT), from the folder in KW_MESHOPT.
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const [from,to]=process.argv.slice(2),{MeshoptSimplifier:M}=await import(pathToFileURL(resolve(process.env.KW_MESHOPT,'node_modules/meshoptimizer/index.js')).href);await M.ready
const b=readFileSync(from),raw=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),[nv,ni,na,want]=new Int32Array(raw,0,4),[error]=new Float32Array(raw,16,1);let at=20
const f32=n=>{const a=new Float32Array(raw,at,n);at+=n*4;return a}
const p=f32(nv*3),a=f32(nv*na),w=[...f32(na)],i=new Uint32Array(raw,at,ni);at+=ni*4;const lock=new Uint8Array(raw,at,nv)
let [out,err]=M.simplifyWithAttributes(i,p,3,a,na,w,lock,want,error,['ErrorAbsolute'])
// Loose bits that nothing can be taken from any more go altogether, smallest first.
if(out.length>want*1.15){const [less,e]=M.simplifyWithAttributes(out,p,3,a,na,w,lock,want,error*4,['ErrorAbsolute','Prune']);if(less.length<out.length)[out,err]=[less,e]}
writeFileSync(to,Buffer.from(Uint32Array.from(out).buffer));console.log(ni/3,'→',out.length/3,'error',(err*1000).toFixed(2),'mm')
