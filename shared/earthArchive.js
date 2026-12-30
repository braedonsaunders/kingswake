// The cut number is part of a pool's identity. Never renumber it when
// neighbouring columns arrive in a different order, or after a backfill.
const cell=x=>Math.floor(x/64)
const key=(x,z)=>x+4096*z
const column=e=>key(cell(e.x),cell(e.z))
const moving=['x','y','z','lo','hi','level']

// IDs include natural rooms. The player's allowance counts only their
// strokes, even on a page that has unloaded most of the lake.
const totals=new WeakMap()
export function worked(earth){
 if(!earth)return 0
 let t=totals.get(earth)
 if(!t)totals.set(earth,t={end:0,count:0})
 for(;t.end<earth.length;t.end++)if(!earth[t.end]?.chamber)t.count++
 return t.count
}

export function receiveStroke(earth,m,chart){
 earth[m.index-1]=m.e
 if(m.worked!==undefined)totals.set(earth,{end:m.index,count:m.worked})
 chart?.apply(m.e,m.index-1)
}

export function opening(earth,start){
 return {type:'earthPage',e:earth[start],count:earth.length,worked:worked(earth),drop:[],append:true,
  rows:pack(earth,Array.from({length:earth.length-start},(_,i)=>start+i))}
}

// Send a run of equal strokes once, with the step to the next one.
// Use it only if every original coordinate comes back exactly.
function pack(earth,ids){
 const rows=[]
 let row,fields
 for(const i of ids){
  const e=earth[i]
  if(row&&row[0]+(row[2]||1)===i&&Object.keys(e).length===fields.length){
   const first=row[1],n=i-row[0],step=row[3]||{}
   let match=true
   for(const k of fields){
    if(n===1&&e[k]!==first[k]&&moving.includes(k)&&Number.isFinite(first[k])&&Number.isFinite(e[k]))step[k]=e[k]-first[k]
    if(e[k]!==(Object.hasOwn(step,k)?first[k]+step[k]*n:first[k])){match=false;break}
   }
   if(match){row[2]=n+1;row[3]=step;continue}
  }
  row=[i,e];fields=Object.keys(e);rows.push(row)
 }
 return rows
}

// Keep whole vertical columns: a shaft can be open to daylight, and
// floor queries need all the cuts above and below the current storey.
// Inside a column the atlas already indexes eight-metre bands.
export function earthArchive(earth){
 const columns=new Map()
 let end=0
 function index(){
  for(;end<earth.length;end++){
   const k=column(earth[end])
   if(!columns.has(k))columns.set(k,[])
   columns.get(k).push(end)
  }
 }
 index()
 return function watch(){
  let x,z,near=new Set()
  function move(p){
   const q=p.travel||p.ship
   const a=cell(q.x),b=cell(q.z)
   if(a===x&&b===z)return
   index()
   const next=new Set(),ids=[],drop=[]
   for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
    const k=key(i,j)
    next.add(k)
    if(!near.has(k)&&columns.has(k))for(const id of columns.get(k))ids.push(id)
   }
   for(const k of near)if(!next.has(k)&&columns.has(k))drop.push(k)
   x=a;z=b;near=next
   if(drop.length||ids.length)return {count:earth.length,worked:worked(earth),rows:pack(earth,ids.sort((a,b)=>a-b)),drop}
  }
  function welcome(p){
   const page=move(p)
   return earth.length<=64&&earth.every(e=>near.has(column(e)))?{earth}:{earth:[],earthPage:page||{count:earth.length,worked:worked(earth),rows:[],drop:[]}}
  }
  return {welcome,move,includes:e=>near.has(column(e))}
 }
}

export function receiveEarth(earth,page,chart){
 if(!page)return
 if(page.append&&earth.length>=page.count)return
 if(page.worked!==undefined)totals.set(earth,{end:page.count,count:page.worked})
 if(page.drop.length)earth.forEach((e,i)=>{if(page.drop.includes(column(e)))delete earth[i]})
 earth.length=page.count
 for(const [i,first,n=1,step] of page.rows){
  earth[i]=first
  for(let j=1;j<n;j++){
   const e=earth[i+j]={...first}
   for(const k in step)e[k]=first[k]+j*step[k]
  }
 }
 if(page.append){
  for(let i=page.rows[0][0];i<page.count;i++)chart?.apply(earth[i],i)
 }else chart?.replay(earth)
}
