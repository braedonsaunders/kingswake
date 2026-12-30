import {Tailor,unfold} from './tailor.js'
// The tailor's own room, so that nobody has to stand still while he sews.
let body,hashes={}
const urlOf=p=>hashes[p]?`/v/${hashes[p]}${p}`:p
const cut=new Map(),load=u=>{let p=cut.get(u);if(!p){p=fetch(urlOf('/folk/'+u)).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return unfold(r)});cut.set(u,p);p.catch(()=>cut.delete(u))}return p}
export async function sew({sex,shape,wear,head,hairStyle,beard,crowd}){
 body??=load('body.bin').then(b=>new Tailor(b))
 const donor=hairStyle&&hairStyle!=='bald'&&hairStyle!==head?hairStyle:null
 const [t,h,hh,...w]=await Promise.all([body,head?load('heads/'+head+'.bin'):null,donor?load('heads/'+donor+'.bin'):null,...wear.map(async([n,no,meta])=>({...await load('wear/'+n+'.bin'),no,meta}))])
 return t.make({sex,shape,wear:w,head:h,hairHead:hh,hairStyle,beard,crowd,farOnly:crowd})
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=async({data:{id,job,hashes:h}})=>{
 if(h){hashes=h;return}
 try{const r=await sew(job);self.postMessage({id,r},[...new Set([r.position,r.normal,r.uv,r.skinIndex,r.skinWeight,r.part,r.blink,r.agape,...r.levels].filter(Boolean).map(a=>a.buffer))])}catch(e){self.postMessage({id,e:e.message})}
}
