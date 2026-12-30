// Read the English Ontario NRN 18.0 GeoPackage, never its address tables.
// NAD83(CSRS) longitude and latitude to metres east and south of our origin
// in UTM zone 17 north, on the GRS80 ellipsoid.
import {DatabaseSync} from 'node:sqlite'
import {writeFileSync} from 'node:fs'
const {cos,sin,tan,sqrt,PI,hypot,max}=Math
function project(lon,lat){
 const a=6378137,f=1/298.257222101,k=.9996,e=f*(2-f),p=lat*PI/180,l=(lon+81)*PI/180,ep=e/(1-e)
 const N=a/sqrt(1-e*sin(p)**2),T=tan(p)**2,C=ep*cos(p)**2,A=cos(p)*l
 const M=a*((1-e/4-3*e*e/64-5*e**3/256)*p-(3*e/8+3*e*e/32+45*e**3/1024)*sin(2*p)+(15*e*e/256+45*e**3/1024)*sin(4*p)-35*e**3/3072*sin(6*p))
 return [5e5+k*N*(A+(1-T+C)*A**3/6+(5-18*T+T*T+72*C-58*ep)*A**5/120)-584000,5122000-k*(M+N*tan(p)*(A*A/2+(5-T+9*C+4*C*C)*A**4/24+(61-58*T+T*T+600*C-330*ep)*A**6/720))]
}
// This edition uses a little endian XY envelope followed by a 2D LineString.
function points(bytes){
 const b=Buffer.from(bytes),n=b.readUInt32LE(45)
 if(b.readUInt32LE(0)!==0x03005047||b.readInt32LE(4)!==4617||b[40]!==1||b.readUInt32LE(41)!==2||n<2||n>50000||b.length!==49+n*16)throw Error('Unexpected NRN geometry')
 return Array.from({length:n},(_,i)=>{
  const x=b.readDoubleLE(49+i*16),y=b.readDoubleLE(57+i*16)
  if(!(x>=-82&&x<=-78&&y>=45&&y<=47))throw Error('Outside survey')
  return project(x,y)
 })
}
function survey(file){
 const db=new DatabaseSync(file,{readOnly:true,allowExtension:false})
 try{
  db.exec('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON')
  return db.prepare(`SELECT fid, RTNUMBER1 AS num, RTNUMBER2 AS alt, TRAFFICDIR AS dir, STRUCTTYPE AS kind, geom
   FROM NRN_ON_18_0_ROADSEG JOIN rtree_NRN_ON_18_0_ROADSEG_geom ON id=fid
   WHERE maxx>=-80.60 AND minx<=-79.25 AND maxy>=46.05 AND miny<=46.42
   AND (RTNUMBER1 IN ('11','17','64','535','654','534') OR RTNUMBER2 IN ('17','64')) AND ROADCLASS IN ('Freeway','Expressway / Highway','Arterial')
   ORDER BY fid`).all().map(({geom,...s})=>({...s,p:points(geom)}))
 }finally{db.close()}
}
// The signed route continues down Front Street across the Sturgeon. End
// points in the NRN coincide exactly, but digitising direction may reverse.
function chain(rows,first,last,back){
 const p=[],bridges=[]
 let row=rows.find(r=>r.fid===first)
 for(;;){
  const part=back?row.p.toReversed():row.p
  if(row.kind==='Bridge')bridges.push({fid:row.fid,p:part})
  p.push(...part.slice(p.length?1:0))
  if(row.fid===last)return {p,bridges}
  rows=rows.filter(r=>r!==row)
  const match=q=>q[0]===p.at(-1)[0]&&q[1]===p.at(-1)[1]
  const next=rows.filter(r=>match(r.p[0])||match(r.p.at(-1)))
  if(next.length!==1)throw Error('Check the NRN join after '+row.fid)
  row=next[0];back=match(row.p.at(-1))
 }
}
const distance=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])
const length=p=>p.slice(1).reduce((s,q,i)=>s+distance(p[i],q),0)
const middle=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2]
// Interpolate the two surveyed carriageways at the same fraction of the
// journey. Sample every eight metres and take a single deck over the La Vase River.
function divide(a,b){
 const at=(p,L)=>{
  let i=1,s=0
  return t=>{
   while(i<p.length-1&&s+distance(p[i-1],p[i])<t*L){s+=distance(p[i-1],p[i]);i++}
   const f=(t*L-s)/distance(p[i-1],p[i])
   return p[i].map((v,j)=>v*f+p[i-1][j]*(1-f))
  }
 }
 const A=length(a.p),B=length(b.p),n=Math.ceil(max(A,B)/8),u=at(a.p,A),v=at(b.p,B)
 const p=Array.from({length:n+1},(_,i)=>middle(u(i/n),v(i/n)))
 const river=(line,id)=>line.bridges.find(q=>q.fid===id).p
 if(!a.bridges.some(b=>b.fid===359589))return {p,bridges:[]}
 const l=river(a,359589),r=river(b,234138)
 return {p,bridges:[{p:[middle(l[0],r[0]),middle(l.at(-1),r.at(-1))]}]}
}
const rows=survey(process.argv[2])
const north=chain(rows.filter(s=>s.dir==='Both directions'&&(s.num==='17'||s.alt==='17')),268881,312059,true)
const highway=(num,first,last,back=true)=>chain(rows.filter(s=>s.num===num&&s.alt!=='17'),first,last,back)
const west=highway('64',297275,417358)
const connect=chain(rows.filter(s=>s.num==='17'||s.alt==='17'),206550,268881,true)
const far=highway('535',351100,344165)
const wasi=highway('654',459784,486014,false)
const south=highway('534',401272,74040)
// The structure at the interchange carries 534 over Highway 11.
south.bridges=south.bridges.filter(b=>b.fid!==74038)
const spur=highway('534',330359,249393)
const lane=(dir,first,last)=>chain(rows.filter(s=>s.dir===dir),first,last,true)
const east=divide(lane('Same direction',300608,55802),lane('Opposite direction',447496,176721))
const extension=divide(lane('Same direction',55802,113783),lane('Opposite direction',176721,393665))
writeFileSync(process.argv[3],JSON.stringify({north,east,west,connect,far,wasi,south,spur,extension}))
