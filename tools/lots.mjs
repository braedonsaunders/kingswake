// node tools/lots.mjs /path/to/boxes.json [--anchor] [--check]
// Survey only. Never read lake saves into a public data product.
import {readFileSync,writeFileSync,mkdirSync,readdirSync,unlinkSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {loadAtlas} from '../server/atlas.js'
import {roadLines,spans,toRoad} from '../shared/roads.js'
import {sheetKey,sheetSide} from '../shared/lidar.js'
import {easternLimit} from '../shared/mattawa.js'
import {dens} from '../shared/greatBeasts.js'
import {reserveAt} from '../shared/reserves.js'
import {siteAt,bigCutBank} from '../shared/sites.js'
import {surveySill,lotWorld} from '../shared/lotPlan.js'
import {anchorSeats,hillMill} from '../shared/anchorWards.js'
import {millBank} from '../shared/countryFields.js'
import {garden,lotTouches} from '../shared/lots.js'
import {harbourBanks} from '../shared/harbourBanks.js'
import {wheelSite} from '../shared/countryPlaces.js'
import {marketRows} from './marketRows.js'
import {harbourJoins} from './harbourJoins.js'
import {harbourCourts} from './harbourCourtList.js'
import {district,plot} from '../shared/streets.js'
import {yardAt} from '../shared/farms.js'
import {reservedGround} from '../shared/grove.js'
import {districtAt,leaveOpen} from '../shared/lotDistricts.js'
import {prepareCountry,dressCountry} from './countryLots.mjs'

const {abs,atan2,cos,sin,hypot,ceil,floor,min,max,round}=Math
const chart=loadAtlas(),anchor=process.argv.includes('--anchor')
const cm=x=>round(100*x)/100,band=x=>floor(x/sheetSide),grid=n=>floor(n/32)
const bounds=(x,z)=>x>=-49996&&x<easternLimit(z,50000)-4&&abs(z)<21996
const wanted=(x,z)=>!anchor||band(x)>=12&&band(x)<=16&&band(z)>=-6&&band(z)<=-3
const bin=(i,j)=>i+j*4096
const buildings=[],streets=new Map(),stats={}
function hash(text){
 let h=2166136261
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
 return h>>>0
}
function house(q){
 return {x:q.x,z:q.z,c:cos(q.yaw),s:sin(q.yaw),a:q.w/2,b:q.d/2}
}
function path(q,p){
 const reach=hypot(q.road.x-q.x,q.road.z-q.z)-p.b
 return {...p,x:p.x+p.s*(p.b+reach/2),z:p.z+p.c*(p.b+reach/2),a:q.court?1.46:1.05,b:reach/2}
}
// Separating axes in the frames of both houses. Also test each wall
// against the other front walk. Two walks may meet.
function apart(p,q,gap){
 const x=q.x-p.x,z=q.z-p.z,dot=abs(p.c*q.c+p.s*q.s),cross=abs(p.c*q.s-p.s*q.c)
 return abs(p.c*x-p.s*z)>=p.a+q.a*dot+q.b*cross+gap||
  abs(p.s*x+p.c*z)>=p.b+q.b*dot+q.a*cross+gap||
  abs(q.c*x-q.s*z)>=q.a+p.a*dot+p.b*cross+gap||
  abs(q.s*x+q.c*z)>=q.b+p.b*dot+p.a*cross+gap
}
function touches(p,s){
 const x=s.u+s.dx*.5-p.x,z=s.v+s.dz*.5-p.z
 const dx=(p.c*s.dx-p.s*s.dz)*.5,dz=(p.s*s.dx+p.c*s.dz)*.5
 const u=x*p.c-z*p.s,v=x*p.s+z*p.c,r=s.r+1.05
 return abs(u)<abs(dx)+p.a+r&&abs(v)<abs(dz)+p.b+r&&
  abs(u*dz-v*dx)<abs(dx)*p.b+abs(dz)*p.a+s.long*.5*r
}
function covered(q,p,walk,save,skip){
 const halo=11
 for(let j=grid(min(q.z,q.road.z)-halo);j<=grid(max(q.z,q.road.z)+halo);j++)
  for(let i=grid(min(q.x,q.road.x)-halo);i<=grid(max(q.x,q.road.x)+halo);i++){
   const k=bin(i,j),list=streets.get(k)
   if(save){
    if(list)list.push(save)
    else streets.set(k,[save])
   }else if(list)for(const b of list){
    if(b===skip)continue
    if(!apart(p,b.p,.34)||!apart(walk,b.p,.18)||!apart(b.walk,p,.18))return true
   }
  }
 return false
}
function bad(x,z,r){
 return !bounds(x,z)||reserveAt(x,z)||siteAt(x,z,r)||bigCutBank(x,z,r)||yardAt(chart,x,z,r)||leaveOpen(x,z,r,false)
}
// Protect the actual turned gardens, not only the centres of the
// cottages. Their front paths are already in the street plan.
const old=chart.ports.map(port=>{
 const d=district(chart,port)
 const yards=d.lots.filter(l=>l.use==='outskirts').map(l=>{
  const g=plot(l),u=(g.X0+g.X1)/2,v=(g.z1+l.d/2)/2
  const centre=d.world(l.x,l.z),c=cos(l.a-d.yaw),s=sin(l.a-d.yaw)
  return {x:centre.x+c*u+s*v,z:centre.z-s*u+c*v,c,s,a:(g.X1-g.X0)/2+2,b:(l.d/2-g.z1)/2+3}
 })
 // Include the keeper and the gate apron in front of the fence.
 for(const b of d.pens)yards.push({x:b.x+sin(b.a)*1.5,z:b.z+cos(b.a)*1.5,c:cos(b.a),s:sin(b.a),a:6,b:6.5})
 const gates=d.pens.map(b=>({x:b.x+sin(b.a)*6.75,z:b.z+cos(b.a)*6.75,c:cos(b.a),s:sin(b.a),a:2,b:1.25}))
 return {port,yards,gates}
})
function grounds(q,p){
 return q.court?{...p,x:p.x+p.s*3.55,z:p.z+p.c*3.55,b:p.b+3.55}:p
}
function survey(q,skip){
 // A rear court has a private strip at its door, and a narrower public
 // passage from there to the street. Reserve both before filling any gap.
 const p=house(q),walk=path(q,p)
 const yard=grounds(q,p)
 if(covered(q,yard,walk,null,skip))return 'occupied'
 if(bad(q.x,q.z,hypot(p.a,p.b)))return 'reserved'
 for(const {port,yards,gates} of old)if(abs(q.x-port.landX)<520&&abs(q.z-port.landZ)<520){
  if(yards.some(y=>!apart(yard,y,.5)||!apart(walk,y,.5)))return 'garden'
  // A wall can miss the pen while its rear garden still cuts across
  // the opening. Include the full clearing behind the house as well.
  if(gates.length){
   const back=q.tier>=2?2:4,front=q.court?7.1:min(q.set,3),shift=(front-back)/2
   const plot={...p,x:p.x+p.s*shift,z:p.z+p.c*shift,a:p.a+.7,b:p.b+(back+front)/2}
   if(gates.some(g=>!apart(plot,g,.4)||!apart(walk,g,.6)))return 'gate'
  }
 }
 if(spans(yard.x,yard.z,20).some(s=>touches(yard,s)))return 'street'
 let lo=Infinity,hi=-Infinity,last
 for(const u of [-p.a,0,p.a])for(const v of q.court?[-p.b,0,p.b,p.b+3.5,p.b+7.1]:[-p.b,0,p.b]){
  const x=p.x+p.c*u+p.s*v,z=p.z-p.s*u+p.c*v
  if(bad(x,z,.8)||reservedGround(chart,x,z))return 'plan'
  const h=chart.height(x,z)
  if(!(h>(chart.still(x,z)??0)+.36))return 'wet'
  lo=min(lo,h);hi=max(hi,h)
  if(hi-lo>min(2,q.w*.23))return 'slope'
  if(!u&&v===p.b)last=h
 }
 // Sub-metre ledges can lie entirely between two metre samples.
 const n=ceil(2*walk.b/.36)
 let landing=last
 for(let i=1;i<=n;i++){
  const v=p.b+walk.b*2*i/n,x=p.x+p.s*v,z=p.z+p.c*v
  if((i%3===0||i===n)&&(bad(x,z,1.1)||reservedGround(chart,x,z,1.1,false,true)))return 'blocked'
  const h=chart.height(x,z)
  if(!(h>(chart.still(x,z)??0)+.2)||abs(h-last)>.18+.26*walk.b*2/n)return 'approach'
  if(i%5===0){
   if(abs(h-landing)>.18+.26*walk.b*10/n)return 'approach'
   landing=h
  }
  last=h
 }
 if(skip)return null
 covered(q,yard,walk,{p:yard,walk,q})
 buildings.push(q)
 return null
}
function seat(road,at,side){
 const r=roadLines[road],S=r.S,l=r[3]
 if(at<0||at>r.length_)return
 let i=0,end=S.length-1
 while(end-i>1){const mid=i+end>>1;if(S[mid]<=at)i=mid;else end=mid}
 if(r[5]?.some(([a,b])=>i>=a&&i<b))return
 const length=S[i+1]-S[i]
 if(!length)return
 const dx=(l[2*i+2]-l[2*i])/length,dz=(l[2*i+3]-l[2*i+1])/length
 return {x:l[2*i]+(at-S[i])*dx,z:l[2*i+1]+(at-S[i])*dz,r:r[2]/2,tx:dx,tz:dz,side}
}
function variety(tier,seed,big){
 if(big){
  if(!tier)return 'barn'
  // A modern wide frontage becomes a row, with a working end to it.
  return ['row','row','row','row','warehouse','market','shop','workshop','row','house'][seed%10]
 }
 if(!tier)return 'house'
 const v=seed%100
 if(v<47)return tier===3?'row':'house'
 if(v<72)return 'house'
 if(v<84)return 'shop'
 if(v<90)return 'workshop'
 return ['inn','smithy','stable','warehouse','hall','shop','workshop','school','bath','chapel'][v-90]
}
function make(o,front,w,d,set,tag,big=false){
 const reach=front.r+set+d*.5
 const x=cm(front.x-front.tz*front.side*reach),z=cm(front.z+front.tx*front.side*reach)
 const yaw=round(atan2(front.tz*front.side,-front.tx*front.side)*1e6)/1e6
 const district=districtAt(x,z),tier=district?.tier??o.tier
 const people=district?.people||o.people
 const seed=hash(tag),kind=variety(tier,seed,big)
 const floors=kind==='barn'?1:tier>=2?2+(seed>>>8)%(tier===3?3:2):1+(seed>>>8)%2
 const n=seed*65536+(hash('lot/'+tag)&65535)
 const id='L'+sheetKey(band(x),band(z))+'.'+n
 return {id,x,z,yaw,w,d,floors,kind,people,seed,tier,road:{x:cm(front.x),z:cm(front.z)},set}
}
// The headlands with no road have hand-sited courts on dry rock.
// The open end of each walk is on a shared landing instead of a road.
// These foundations were selected from the first survey. Keep them
// stable when fitting the neighbours around an edited gate or square.
const civicIds=new Set([hillMill,'L-242.181552469219535','L-242.232124933380754',...anchorSeats.map(s=>s.hall)])
const civic=[
 [235485100129,33181.06,-8732.79,-2.164339,9.72,11,33172.69,-8738.44,2.7],
 [25888471351555,32909.2,-9271.48,-.57259,10.11,12,32903.02,-9261.9,2.7],
 [23886412215421,33460.89,-8909.39,-.620249,9.22,9,33455.13,-8901.33,2.7],
 [56016628136344,34042.91,-9619.01,.005494,10.21,11,34042.96,-9608.91,2.7],
 [27117235825941,34076.09,-8535.9,-.035699,9.2,10,34075.72,-8525.51,2.7],
 [152508924539429,34751.94,-8900.89,1.58585,10.44,13,34763.84,-8901.07,2.7],
 [254455651275796,33441.84,-10139.63,.018254,8.48,16,33442.1,-10125.38,3.55],
 [60859235233528,34756.43,-10143.75,-3.101614,10.19,11,34756,-10154.64,2.7],
 [46483030791529,34225.21,-7953.45,-1.017502,10.77,10,34216.36,-7947.99,2.7],
 [75445123756205,34945.79,-7934.69,-1.022446,7.87,10.05,34932.38,-7926.49,8],
 [181552469219535,33874.81,-8997.74,1.582701,10.05,16,33888.26,-8997.9,3.55],
 [232124933380754,33898.43,-9077.32,-1.559169,10.82,13,33887.33,-9077.19,2.7],
 [118210887948380,33838.45,-9460.17,.01724,11,10.91,33838.64,-9449.27,3.55]
]
for(const [n,x,z,yaw,w,d,u,v,set] of civic){
 const id='L'+sheetKey(band(x),band(z))+'.'+n
 const reason=survey({id,x,z,yaw,w,d,road:{x:u,z:v},set,tier:districtAt(x,z).tier,
  seed:floor(n/65536),floors:3,kind:id===hillMill?'mill':n===181552469219535?'market':n===232124933380754?'chapel':'hall',people:'human'})
 if(!civicIds.has(id)||reason)throw Error('Civic plan '+id+' '+reason)
}
const courts={}
function courtAddress(q){
 const tag='court/'+q.x+'/'+q.z
 q.seed=hash(tag)
 q.id='L'+sheetKey(band(q.x),band(q.z))+'.'+(q.seed*65536+(hash('lot/'+tag)&65535))
}
for(const q of anchor?marketRows:[...marketRows,...harbourCourts]){
 courtAddress(q)
 const city=districtAt(q.x,q.z)?.city
 const result=survey(q)||city
 if(marketRows.includes(q)&&result!=='crown')throw Error('Market door '+q.id+' '+result)
 courts[result]=(courts[result]||0)+1
}
console.log('Courts',courts)
const shapes=JSON.parse(readFileSync(process.argv[2]))
const homes=new Map(),sources=[]
for(const corners of shapes){
 const [[a,b],,[u,v]]=corners,x=cm((a+u)*.5),z=cm((b+v)*.5)
 if(!bounds(x,z))continue
 const k=bin(floor(x/160),floor(z/160))
 homes.set(k,(homes.get(k)||0)+1)
 if(wanted(x,z))sources.push({x,z,corners})
}
function village(x,z){
 let n=0
 for(let i=floor(x/160)-1;i<=floor(x/160)+1;i++)for(let j=floor(z/160)-1;j<=floor(z/160)+1;j++)n+=homes.get(bin(i,j))||0
 return n>=15?1:0
}
const folk=chart.ports.filter(p=>!['white','ash','rook'].includes(p.id))
function regional(x,z){
 let d=Infinity,people='human'
 for(const p of folk){
  const r=(x-p.x)**2+(z-p.z)**2
  if(r<d){d=r;people=p.people.length>1?'human':p.people[0]}
 }
 return people
}
function place(o){
 const {x,z,corners}=o
 const p=toRoad(x,z,168)
 if(!p)return 'remote'
 const {tx,tz,at,road}=p,side=Math.sign(tx*(z-p.z)-tz*(x-p.x))||1
 const ward=districtAt(x,z)
 o.tier=ward?.tier??village(x,z)
 o.people=ward?.people||regional(x,z)
 const core=o.tier===3
 const width=2*max(...corners.map(([u,v])=>abs(tx*(u-x)+tz*(v-z))))
 const depth=2*max(...corners.map(([u,v])=>abs(tx*(v-z)-tz*(u-x))))
 const tag=JSON.stringify(corners),n=width>19&&depth>10?min(28,round(width/9)):1
 const w=cm(min(11,max(5,width/n-.55))),d=cm(min(16,max(7,depth)))
 const setback=cm(max(2.65,min(core?3.55:o.tier===2?8:158,p.d-p.r-d/2)))
 let made=0,reason
 for(let j=0;j<n;j++){
  const key=tag+'/'+j
  for(const shift of [0,1.6,-1.6,3.2,-3.2,6,-6]){
   const f=seat(road,at+(j-(n-1)*.5)*(w+.58)+shift,side)
   if(!f)continue
   const q=make(o,f,shift?max(5,cm(w*.76)):w,shift?max(7,cm(d*.8)):d,setback,key,n>1)
   if(civicIds.has(q.id)){made++;break}
   reason=survey(q)
   if(!reason){made++;break}
   if(reason==='reserved'||reason==='wet')break
  }
 }
 return made?'placed':reason||'end'
}
const sheet=q=>sheetKey(band(q.x),band(q.z))
sources.sort((a,b)=>sheet(a)-sheet(b)||a.z-b.z||a.x-b.x)
for(const o of sources){
 const reason=place(o)
 stats[reason]=(stats[reason]||0)+1
}
console.log('Sources',sources.length,stats,'Plans',buildings.length)
// Measure street frontage along surveyed arclength, on both sides. Fit a
// whole run of fronts at once so one broad end house can't strand a gap.
function strip(f){
 const r=f.r+6.65,s=f.tz*f.side,c=-f.tx*f.side
 return {x:f.x-r*s,z:f.z-r*c,c,s,a:.01,b:3.9}
}
function wall(p){
 const list=streets.get(bin(grid(p.x),grid(p.z)))
 return list?.some(b=>!apart(p,b.p,0))
}
// Keep the dense grid around the market, then let runs split into
// terraces, cottage pairs and isolated gardens within the outer ward.
function density(w,x,z){
 if(w.tier===3)return 1
 if(w.city==='crown')return max(0,1-(hypot(x-33800,z+9150)-1400)/1730)
 return max(0,(1-hypot(x-w.x,z-w.z)/w.r)/.44)
}
function fill(road,side,a,b,outer){
 const n=ceil((b-a)/11.45),pitch=(b-a)/n
 if(pitch<5.45)return
 for(let j=0;j<n;j++){
  const at=a+(j+.5)*pitch,f=seat(road,at,side)
  if(!f)continue
  const tag='row/'+cm(f.x)+'/'+cm(f.z)+'/'+side
  const p=strip(f),ward=districtAt(p.x,p.z)
  if(!ward)continue
  const weight=density(ward,p.x,p.z)
  if(outer&&(hash('terrace/'+floor(f.x/38)+'/'+floor(f.z/38))%100>weight*90||hash(tag)%100>weight*100))continue
  const distance=outer?cm(3.4+(1-weight)*8+hash(tag)%3):2.7
  for(const trim of [0,.75,2,4,6]){
   const w=cm(min(11,max(5,pitch-.48-trim)))
   const q=make({},f,w,trim?7:8+hash(tag)%9,distance,tag)
   if(q.tier!==(outer?2:3))break
   if(!outer)q.kind='row'
   else if(weight<.55)q.floors=1+q.seed%2
   const fault=survey(q)
   if(!fault||fault==='reserved'||fault==='wet'||w===5&&trim)break
  }
 }
}
// Junctions and short bends can leave room for a shop next to one
// long blank gable. Work back from both ends before leaving an alley.
function closeGap(id,side,a,b){
 if(b-a<4.3)return
 for(let s=a+2.5;s<b-1.5;s+=1.12){
  const f=seat(id,s,side)
  if(!f)continue
  const tag='corner/'+cm(f.x)+'/'+cm(f.z)+'/'+side
  for(const w of [11,8,6.3,5]){
   const q=make({},f,w,7,2.55,tag)
   if(q.tier!==3)break
   q.kind=q.seed%2?'shop':'row'
   q.floors=w>=8?4:2+q.seed%2
   if(!survey(q)){s+=w*.5+1.9;break}
  }
 }
}
function streetRuns(add,outer=false,tight=false){
 const cities={}
 let frontage=0,built=0
 for(const [id,road] of roadLines.entries()){
  if(!road.class)continue
  const l=road[3],S=road.S
  for(const side of [-1,1]){
   let a=null,b
   const finish=()=>{if(a!==null&&add)(tight?closeGap:fill)(id,side,a,b,outer);a=null}
   for(let i=0;i<S.length-1;i++){
    if(!wanted(l[2*i],l[2*i+1])){finish();continue}
    const len=S[i+1]-S[i],n=ceil(len),step=len/n
    // Test the district in short sections; most roads are in the country.
    for(let j=0;j<n;){
     const at=S[i]+step*(j+.5),f=seat(id,at,side)
     if(!f){finish();break}
     const p=strip(f)
     const ward=districtAt(p.x,p.z)
     if(ward?.tier!==(outer?2:3)){finish();j+=ward?4:20;continue}
     const city=cities[ward.city]??={front:0,built:0}
     j++
     if(wall(p)){city.front+=step;city.built+=step;built+=step;frontage+=step;finish();continue}
     if(add){
      if(a===null)a=at-step/2
      b=at+step/2
     }else if(!bad(p.x,p.z,0)&&!reservedGround(chart,p.x,p.z)&&chart.height(p.x,p.z)>(chart.still(p.x,p.z)??0)+.36){
      city.front+=step;frontage+=step
     }
    }
   }
   finish()
  }
 }
 if(!add)for(const [name,c] of Object.entries(cities))console.log(name,round(c.built),round(c.front),cm(100*c.built/c.front))
 if(!add)console.log('Core street sides',round(built),'of',round(frontage),'m',cm(100*built/frontage)+'%')
}
streetRuns(true)
streetRuns(true,false,true)
streetRuns(true,true)
console.log('Fronts',buildings.length)
backCourts()
prepareCountry(buildings,chart)
const dryLots=bankSurvey()
// Fit the approaches to the old quays last. A new court cannot take
// the place of a street front, a back house or a relocated mill.
for(const q of harbourJoins){
 if(anchor&&districtAt(q.x,q.z)?.city!=='crown')continue
 courtAddress(q)
 const reason=crossesWater(q)?'bank':survey(q)
 if(reason)throw Error('Harbour approach '+q.id+' '+reason)
 dryLots.push(q)
}
// The retaining gardens were fitted after the houses. Their extra tree
// clearance must not feed back into the survey, but a bank cannot cross a
// house, yard or approach. Use the same test as a circular building claim.
for(const {x,z,w} of harbourBanks){
 const block=streets.get(bin(grid(x),grid(z)))
 const hit=block?.find(({q})=>lotTouches(q,x,z,w/2))
 if(hit)throw Error('Retaining wall crosses '+hit.q.id)
}
streetRuns(false)
const folder='public/lake/lots',tiles=new Map(),ids=new Set(),tiers=[0,0,0,0]
// Keep a full arena, including the approach of any house outside it.
// Filter after fitting the streets so adjacent addresses stay put.
const hunts=Object.values(dens).filter(h=>h.gift&&Number.isFinite(h.x+h.z))
for(const q of dryLots){
 if(hunts.some(h=>lotTouches(q,h.x,h.z,h.r)))continue
 const sill=surveySill(chart,q)
 const foot=lotWorld(q,0,q.d/2+1.4)
 if(sill-chart.height(foot.x,foot.z)>3){
  console.log('Too high for steps',q.id)
  continue
 }
 if(ids.has(q.id))throw Error('Duplicate survey id '+q.id)
 ids.add(q.id)
 tiers[q.tier]++
 const i=band(q.x),j=band(q.z),key=sheetKey(i,j)
 if(!tiles.has(key))tiles.set(key,{i,j,rows:[]})
 const row=[Number(q.id.split('.')[1]),q.x,q.z,q.yaw,q.w,q.d,q.floors,q.kind,q.people,q.seed,q.tier,q.road.x,q.road.z,q.set]
 row.push(q.court||null,sill)
 tiles.get(key).rows.push(row)
}
const check=process.argv.includes('--check')
function publish(name,data){
 if(!check)writeFileSync(name,data)
 else if(!readFileSync(name).equals(Buffer.from(data)))throw Error('Survey differs at '+name)
}
if(!check)mkdirSync(folder,{recursive:true})
const list=[],files=[]
let bytes=0
for(const {i,j,rows} of [...tiles.values()].sort((a,b)=>a.j-b.j||a.i-b.i)){
 const chunks=[]
 for(let k=0;k<rows.length;k+=96)chunks.push(JSON.stringify(rows.slice(k,k+96)).slice(1,-1))
 const name=i+'_'+j+'.bin',data=gzipSync('['+chunks.join(',\n')+']',{level:9})
 publish(folder+'/'+name,data)
 list.push([i,j]);files.push(name)
 bytes+=data.length
}
for(const f of readdirSync(folder))if(/^-?\d+_-?\d+\.bin$/.test(f)&&!files.includes(f)){
 if(check)throw Error('Stale sheet '+f)
 unlinkSync(folder+'/'+f)
}
const format=['number','x','z','yaw','width','depth','floors','kind','people','seed','tier','roadX','roadZ','setback','court','sill']
publish(folder+'/sheets.json',JSON.stringify({format,files})+'\n')
publish('shared/lotIndex.js','// Generated by tools/lots.mjs\nexport const lotSheets='+JSON.stringify(list)+'\n')
console.log('Lots',ids.size,tiers,'sheets',tiles.size,'bytes',bytes)

// Look down the sides of existing houses, in their own frame. Use the
// interstices first. In a close terrace a pair can yield a strip of their
// frontage to a passage. Recheck both shifted doorways first.
function recede({q,p},amount){
 if(!amount)return q
 const d=amount/2,shift=(x,z)=>({x:cm(x+p.c*d),z:cm(z-p.s*d)})
 const road=shift(q.road.x,q.road.z),near=toRoad(road.x,road.z,.009)
 if(!near||abs(near.r+q.set+p.b-hypot(q.x-q.road.x,q.z-q.road.z))>.012)return
 const move={...q,...shift(q.x,q.z),w:cm(q.w-abs(amount)),road}
 if(sheet(move)!==sheet(q)||districtAt(move.x,move.z)?.tier!==q.tier)return
 const b=streets.get(bin(grid(q.x),grid(q.z))).find(b=>b.q===q)
 if(!survey(move,b))return move
}
function backCourts(){
 const protectedIds=civicIds
 const gateways=new Map(),pairs=[]
 for(const q of buildings){
  if(q.tier<2||q.set>12||protectedIds.has(q.id))continue
  const nearby=streets.get(bin(grid(q.x),grid(q.z)))
  const a=nearby.find(b=>b.q===q),{p}=a
  let second,space=11
  for(const b of nearby){
   if(b===a||b.q.tier!==q.tier||b.q.set>12||protectedIds.has(b.q.id))continue
   if(p.c*b.p.c+p.s*b.p.s<.997)continue
   const dx=b.q.x-q.x,dz=b.q.z-q.z
   if(abs(p.s*dx+p.c*dz)>8)continue
   const gap=p.c*dx-p.s*dz-p.a-b.p.a
   if(gap>=0&&gap<space){space=gap;second=b}
  }
  if(second)pairs.push({a,b:second,space})
 }
 pairs.sort((a,b)=>b.space-a.space)
 for(const {a,b,space} of pairs){
  const {p,q}=a,w=districtAt(q.x,q.z)
  if(!w||q.seed%100>=density(w,q.x,q.z)*100)continue
  const trim=max(0,3.55-space)
  if(trim&&min(q.w,b.q.w)-trim/2<5)continue
  const offset=(q.w+space)/2
  const x=q.road.x+p.c*offset,z=q.road.z-p.s*offset
  const road=toRoad(x,z,.6)
  if(!road||abs(road.tz*p.s-road.tx*p.c)<.999)continue
  const side=Math.sign(road.tz*p.s-road.tx*p.c)
  const f={...road,side}
  const tag='yard/'+q.id+'/'+b.q.id,seed=hash(tag)
  const spacing=q.tier===3?20:25
  if(gateways.get(bin(grid(x),grid(z)))?.some(pt=>hypot(pt.x-x,pt.z-z)<spacing))continue
  const left=recede(a,-trim/2),right=recede(b,trim/2)
  if(!left||!right)continue
  const first=a.p,next=b.p
  a.p=house(left)
  b.p=house(right)
  const reach=max(q.set+q.d,b.q.set+b.q.d)
  let found=false
  for(const depth of [seed%3?10:23,9,27,41]){
   const rear=make({},f,depth===9?6:7+seed%5,depth===9?7:8+(seed>>>8)%6,cm(reach+depth),tag)
   if(!(rear.tier>=2))continue
   rear.kind=['shed','house','workshop','house','stable','workshop','shed','house'][(seed>>>4)%8]
   rear.floors=rear.kind==='house'?2+(seed>>>9)%2:rear.kind==='workshop'?1+(seed>>>9)%2:1
   rear.court=['vegetables','orchard','green','yard'][(seed>>>13)%4]
   if(survey(rear))continue
   found=true
   Object.assign(q,left)
   Object.assign(b.q,right)
   a.walk=path(q,a.p)
   b.walk=path(b.q,b.p)
   for(let i=grid(x-spacing);i<=grid(x+spacing);i++)for(let j=grid(z-spacing);j<=grid(z+spacing);j++){
    const k=bin(i,j)
    if(!gateways.has(k))gateways.set(k,[])
    gateways.get(k).push({x,z})
   }
   break
  }
  if(!found){a.p=first;b.p=next}
 }
 console.log('Back courts',buildings.filter(q=>q.court).length)
}

// A metre-wide stream slips between centre and corner samples. Check
// the entire closed plan on a half-metre grid, allowing the half-diagonal
// of a sample square beyond the bank. Keep the atlas's quiet clearings.
function crossesWater(q){
 const region=chart.country
 const {x,z,w,d}=q,c=cos(q.yaw),s=sin(q.yaw),length=d+(q.court?7.1:0)
 if(region.nearWater(x,z)>hypot(w/2,length-d/2)+1)return false
 const nx=ceil(w*2),nz=ceil(length*2)
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
  const u=w*(i/nx-.5),v=length*j/nz-d/2
  const X=x+c*u+s*v,Z=z-s*u+c*v
  if(region.nearWater(X,Z)<.38&&region.wild(X,Z)>=.5||chart.still(X,Z)!=null)return true
 }
 return false
}
// First try the same side of the road, then the other streets of this
// ward. Keep the original house number, use and floors.
function* alternatives(q){
 const origin=toRoad(q.road.x,q.road.z,.02)
 if(!origin)return
 const side=Math.sign(origin.tz*sin(q.yaw)-origin.tx*cos(q.yaw))
 for(const distance of [0,1,2,3,4,5,6,8,10,12,15,18,22,26,32,38,46,55,65,78,90]){
  for(const delta of distance?[distance,-distance]:[0]){
   const f=seat(origin.road,origin.at+delta,side)
   if(f)yield f
  }
 }
 const nearby=[],reach=420
 for(const s of spans(q.x,q.z,reach)){
  if(!s.on||s.bridge)continue
  for(let d=.6;d<s.long;d+=1.2){
   const f=seat(s.road,s.at+d,1)
   if(!f)continue
   const gap=hypot(q.x-f.x,q.z-f.z)
   if(gap<reach)nearby.push({...f,gap})
  }
 }
 for(const f of nearby.sort((a,b)=>a.gap-b.gap)){
  yield f
  yield {...f,side:-1}
 }
}
// The wheel, race and tail water must fit without clearing any other
// yard. Test against the new plan, never the published sheets.
function runs(q){
 return millBank(chart,q,wheelSite(chart,q),(land,x,z,r)=>{
  if(garden(q,x,z,r)||bad(x,z,r)||reservedGround(land,x,z,r))return false
  return !streets.get(bin(grid(x),grid(z)))?.some(b=>garden(b.q,x,z,r))
 })
}
function onBank(q){
 const ward=districtAt(q.x,q.z)
 for(const f of alternatives(q)){
  for(const [w,d] of [[q.w,q.d],[cm(max(5,.78*q.w)),cm(max(7,.8*q.d))],[5,7]]){
   for(const set of q.court?[q.set]:[q.set,2.7,5,8,13,18,24,32]){
    const a=make(q,f,w,d,set,q.id)
    if(sheet(a)!==sheet(q)||a.tier!==q.tier||districtAt(a.x,a.z)?.city!==ward?.city)continue
    const next={...q,x:a.x,z:a.z,yaw:a.yaw,w,d,road:a.road,set}
    const p=house(next),yard=grounds(next,p),walk=path(next,p)
    if(survey(next,true)||crossesWater(next))continue
    const foot=lotWorld(next,0,d/2+1.4)
    next.sill=surveySill(chart,next)
    if(next.sill-chart.height(foot.x,foot.z)>3)continue
    if(q.kind==='mill'&&!runs(next))continue
    covered(next,yard,walk,{p:yard,walk,q:next})
    return next
   }
  }
 }
}
function bankSurvey(){
 const wet=new Set(buildings.filter(crossesWater))
 // Vacate the original sites first, including their approaches. New
 // candidates must clear every dry neighbour and every successful move.
 for(const [k,list] of streets)if(list.some(o=>wet.has(o.q)))streets.set(k,list.filter(o=>!wet.has(o.q)))
 const dry=[]
 let moved=0
 for(const q of buildings){
  if(q.tier<2)dressCountry(q)
  if(!wet.has(q)){dry.push(q);continue}
  const near=onBank(q)
  if(!near)throw Error('No dry position for '+q.id+' '+q.kind)
  dry.push(near)
  moved++
  console.log('Moved to bank',q.id,q.kind)
 }
 console.log('Water survey',{moved})
 return dry
}
