// The smooth ground of the game every eight metres, for shift.py.   node low.mjs <root> part parts
import {writeFileSync,existsSync,mkdirSync} from 'node:fs'
const [,,root,part,parts]=process.argv,{loadAtlas}=await import(root+'/server/atlas.js'),{sheets}=await import(root+'/shared/inlandIndex.js'),a=loadAtlas(),S=2304,n=292
mkdirSync('low',{recursive:true})
sheets.forEach(([i,j],k)=>{
 if(k%parts!=part||existsSync(`low/${i}_${j}.f4`))return
 // centres of eight metre squares, two of them outside the sheet all round
 const h=new Float32Array(n*n)
 for(let v=0;v<n;v++)for(let u=0;u<n;u++)h[v*n+u]=a.smooth(i*S+(u-1.5)*8,j*S+(v-1.5)*8)
 writeFileSync(`low/${i}_${j}.f4`,Buffer.from(h.buffer))
})
