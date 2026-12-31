// What the game knows already, for crags.py.
//   node crags.mjs <root> edge i_j ...   the charted outline every 2 m, signed, water below nought
//   node crags.mjs <root> base i_j ...   the smooth ground at every sample of the squares it asks about
import {readFileSync,writeFileSync} from 'node:fs'
const [,,root,what,...ids]=process.argv,{loadAtlas}=await import(root+'/server/atlas.js'),a=loadAtlas(),S=2304
for(const id of ids){
 const [i,j]=id.split('_').map(Number)
 if(what==='edge'){
  const n=1157,o=new Int8Array(2*n*n)
  for(let v=0;v<n;v++)for(let u=0;u<n;u++){const x=i*S+u*2,z=j*S+v*2,d=a.outline(x,z);o[v*n+u]=Math.max(-120,Math.min(120,Math.round(d*3)));o[n*n+v*n+u]=d>0&&a.still(x,z)!==null?1:0}
  writeFileSync(`crag/${id}.edge`,Buffer.from(o.buffer));continue
 }
 const b=readFileSync(`crag/${id}.cells`),c=new Int32Array(b.buffer,b.byteOffset,b.length/4),h=new Float32Array(c.length/2*256);let k=0
 for(let n=0;n<c.length;n+=2)for(let v=0;v<16;v++)for(let u=0;u<16;u++)h[k++]=a.smooth(i*S+c[n+1]*8+u*.5,j*S+c[n]*8+v*.5)
 writeFileSync(`crag/${id}.base`,Buffer.from(h.buffer))
}
