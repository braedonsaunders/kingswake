// The fans and the spurs are cut together. Keep feet and arm feathers on
// the normal skeleton. The two large fans each have one common attachment
// between the shoulder blades and identical topology in the two cuts.
export function pinions(folded,spread){
 const {a}=folded,n=a.by.length,wing=new Uint8Array(n),side=new Int8Array(n)
 for(let i=0,j;i<n;i=j){
  j=i+1
  while(j<n&&a.by[j]===a.by[i])j++
  if(j-i<1000)continue
  wing.fill(1,i,j)
  side.fill(i<n/2?-1:1,i,j)
 }
 const rest={...a}
 for(const level of ['t0','t1','t2'])rest[level]=a[level].filter(i=>!wing[i])
 const ids=new Map(),index=[]
 for(const i of a.t1)if(wing[i]){
  if(!ids.has(i))ids.set(i,ids.size)
  index.push(ids.get(i))
 }
 const colour=[],cuts=[folded,spread].map(g=>{
  const pos=[]
  for(const i of ids.keys()){
   const k=g.span.off/32767
   pos.push(g.a.off[3*i]*k+side[i]*.151,g.a.off[3*i+1]*k,g.a.off[3*i+2]*k+.14)
  }
  return new Float32Array(pos)
 })
 for(const i of ids.keys()){
  const k=a.ao[i]/255
  colour.push(.13*k,.102*k,.094*k)
 }
 return {body:{...folded,a:rest},fans:{cuts,colour:new Float32Array(colour),index:new Uint16Array(index)}}
}
