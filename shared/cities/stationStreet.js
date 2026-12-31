import {block,from,room} from '../plan.js'

const {PI,atan2}=Math
const axis={x:0,z:0,a:0}
const floor=(b,x,z,w,d)=>({...from({...axis,a:b.a},x,z),a:b.a,w,d,y:0})

// The claim slips belong to the traveller. Two friends can take the
// same errand, and neither can collect twice or skip the parcels desk.
const deliveries=[
 ['hotel','The Pendulum Hotel','Night porter','The bell in the lobby calls me. The little one in my pocket calls the bell. I seem to have left it on the train.',
  'pocket bell','That’s the one. Now I can find myself again.',{say:'A room till morning',bed:true,cost:{gold:4}}],
 ['cafe','The Early Bird','Cook','We open before the sun. Usually. My alarm rooster went up Kite Hill in a hatbox.',
  'hatbox that crows','Keep your fingers out. He owes me six mornings.',{say:'Two hot pies',cost:{gold:2},give:{food:2}}],
 ['shop','Up Hill Outfitters','Outfitter','I sell boots for climbing. The left ones come back down by rail. The right ones walk.',
  'sack of left boots','Seven lefts! That gives me three pairs and a spare if you walk in circles.',{say:'Buy a splitting wedge',cost:{gold:3},give:{wedge:1}}]
]
const specials={
 hotel:['Is breakfast included?','Breakfast is a knock at six. A second knock means the toast is on fire.','Order breakfast',2,'food'],
 cafe:['What’s in the pie?','We call it yesterday’s special. Saves the cook having to remember.','Try the stew instead',3,'stew'],
 shop:['Do the boots leak?','A little in the toes. I drill a hole in the heel to let it back out.','Buy a roll of cloth',5,'cloth']
}
export function streetCounters(street,marks,origin,open){
 const lost=marks.find(m=>m.id==='parcels').talk.nodes,parcels=lost.first.choices
 for(const [id,label,name,text,load,reply,sale] of deliveries){
  const b=street.find(b=>b.trade===id)
  const flag='glasshouse/parcels/first/'+parcels.length
  parcels.push({say:'Take the '+load+' to '+label,once:true,when:()=>!b.plot.gone,to:id})
  lost[id]={text:'Sign here. Read the label to me before you go. Last week a man delivered his own trousers.'}
  const [say,answer,offer,gold,item]=specials[id]
  b.counter={id,label,talk:{name,nodes:{
   first:{text,choices:[sale,{say:'Return the '+load,need:{flag},once:true,give:{gold:3},to:'home'},{say,to:'more'}]},
   more:{text:answer,choices:[{say:offer,cost:{gold},give:{[item]:1}}]},
   home:{text:reply}
  }}}
 }
 const square=street.find(b=>b.kind==='square')
 square.counter={id:'fog',label:'Lake fog',talk:{name:'Fog merchant',nodes:{
  first:{text:'Fresh fog! One jar will hide you from your creditors. Two will hide your creditors from you.',choices:[
   {say:'Why a lighthouse here?',to:'beacon'},{say:'Buy a jar',cost:{gold:1},give:{food:1},to:'jar'}]},
  beacon:{text:'The railway ordered a light for the end of the pier. Freight was paid as far as this square. There it stands.'},
  jar:{text:'Now you’ve let the fog out. Still, there’s a pickled egg in the bottom.'}
 }}}
 for(const b of street)if(b.counter){
  const p=b.kiosk?from(b.kiosk,0,.9):from(b,0,-b.walk/2+.54)
  Object.assign(b.counter,{x:p.x-origin.x,z:p.z-origin.z,when:()=>open()&&!b.plot.gone})
  marks.push(b.counter)
 }
}

// Road 43 cuts across the station axis. Keep its grade and its line
// through the middle of the street, including the bend by the motor works.
export function stationStreet(origin,part,ledge,track,path){
 const street=[]
 let revision=4
 const add=(p,w,d,a,kind,q=ledge)=>{
  const b=part(p,w,d,a)
  b.id='crown.front.'+street.length
  b.revision=revision
  b.kind=kind
  b.q=q
  b.plot.shape[0].fall=1.8
  b.plot.clear[0].w=w+1
  b.plot.clear[0].d=d+2
  street.push(b)
  return b
 }
 const row=(frame,start,walk,kind,plan,q)=>{
  let x=start
  for(const [w,d,n,roof] of plan){
   const b=add(from(frame,x+w/2,-(d+walk)/2),w,d+walk,frame.a,kind,q)
   const bay=street.length,step=3.04+(bay*7%5)*.155
   Object.assign(b,{n,roof,walk,bay,step,h:4.38+(n-1)*step})
   const a={...axis,a:b.a}
   const desk=bay===4?'hotel':bay===6?'shop':bay===14?'cafe':null
   if(desk){
    const o={...from(a,0,-walk/2),a:b.a}
    const r=room({...o,w:w-.44,d:d-.3,top:3.88,doors:[{side:'f',at:0,w:2.4}]})
    b.trade=desk
    b.room=r.dark
    b.plot.floors.push(r.floor)
    b.plot.shape.push(r.cut)
    b.plot.solids.push(...r.solids,block(o,0,0,desk==='hotel'?8:4,1.08,1.13))
    if(desk==='hotel')for(const side of [-1,1])b.plot.solids.push(block(o,side*(w/2-3.52),d/2-1.4,6.9,5.6,4))
    if(desk!=='hotel')b.plot.solids.push(block(o,0,-3.3,desk==='cafe'?4.6:5.9,.72,desk==='cafe'?1.14:2.64))
    if(desk==='cafe')for(const side of [-1,1])b.plot.solids.push(block(o,side*3.12,3.72,1.37,1.38,1))
   }else b.plot.solids.push(block(a,0,-walk/2,w-.16,d,b.h+2,-1))
   b.plot.floors.push(floor(b,0,d/2,w,walk))
   x+=w
  }
 }
 const at=(x,z,a=0)=>({...from(origin,x,z),a:origin.a+a})
 const road=at(0,70.51,-.13072)
 const opposite={...from(road,0,4.2),a:road.a+PI}
 // Leave the old motor works its yard and keep two alleys down to the lake.
 row(opposite,-42,3.9,'street',[[10,14,4,2],[8,13,3,1],[9,15,4,0],[31,21,5,3],[7,14,3,0],[8,13,4,1],[7,12,3,2]])
 row(opposite,-116,3.9,'street',[[15,16,4,1],[10,14,3,0],[8,13,3,2],[12,14,4,0],[9,14,3,1],[12,16,4,2]])
 // The short returns shelter the forecourt without closing off the platforms.
 row(at(-22,0,PI/2),-54,3.4,'court',[[10,13,4,1],[8,12,3,2],[10,14,3,0]])
 row(at(22,0,-PI/2),25,3.4,'court',[[9,13,3,0],[8,13,4,1],[12,14,4,2]])
 row(at(0,44),-118,3,'yard',[[16,15,3,2],[11,15,2,1],[13,15,3,1],[14,15,2,0],[11,14,3,2]])
 row(at(0,47),54,3,'yard',[[12,17,3,1],[14,18,3,0],[9,16,4,2],[13,17,3,1],[19,18,4,0]])
 // Both sides of the first climb follow the streetcar, with the wires
 // and rails still belonging to the original eight-metre right of way.
 const a=atan2(path[4].x-path[0].x,path[4].z-path[0].z)
 for(const side of [-1,1]){
  const p=from({...path[0],a},side*4.2,0)
  row({...p,a:a-side*PI/2},side>0?7:-40,2.7,'hill',[[11,11,3,0],[9,11,2,2],[13,12,3,1]],track[0])
 }
 const ramp=add(at(0,55.5),42,11,origin.a,'ramp')
 ramp.plot.floors.push(floor(ramp,0,0,12,11))
 for(const side of [-1,1])for(let i=0;i<9;i++)ramp.plot.floors.push(floor(ramp,side*13.5,(i-4)*11/9,15,11/9))
 // Keep the station doors and the centre of the carriage drive open.
 for(const [kind,x,z,w,d,a] of [
  ['cab',-9.3,45.7,2.1,5.8,PI],['cab',9.3,45.7,2.1,5.8,0],
  ['news',-11,36.4,3.6,2.6,0],['flowers',11,36.4,4.5,2.9,0],
  ['bags',4.6,36,1.3,2.4,-.3],['bags',-5,39,1.3,2.4,.48]
 ]){
  const b=add(at(x,z),w,d,origin.a+a,kind)
  if(kind==='cab')b.team=[{...from({...axis,a:b.a},0,1.08),a:b.a+PI}]
  b.stand=true
  b.plot.shape.length=0
  b.plot.solids.push(block({...axis,a:b.a},0,0,w,d,kind==='bags'?1.2:2.3))
 }
 revision=5
 // The square stands on the old turn by the livery. Stop the shops short
 // of the stair by the great hall and the cottages already standing below.
 row(at(0,41),-156,3,'yard',[[9,12,4,2],[8,13,3,1],[10,12,2,0],[11,14,3,2]])
 const lower=at(-150,52.32,-.103)
 const cottages={...from(lower,0,4.65),a:lower.a+PI}
 row(cottages,-28,2.5,'street',[[9,6.6,3,1],[8,7,2,2],[11,7.9,3,0],[8,7.5,4,1],[9,8.7,3,0],[10,8.2,3,2]])
 row(cottages,-55,2.2,'street',[[9,4.3,3,0],[8,5.8,2,1],[7,6.7,3,2]])
 row({...from(road,0,-5),a:road.a},47,3,'street',[[11,9,3,1],[9,9,4,0],[8,9,3,2],[11,11,3,1],[15,14,2,0],[13,15,3,1]])
 row({...from(road,0,-6.2),a:road.a},-82,2.2,'street',[[9,6,3,1],[10,6,4,0],[7,6,3,2],[11,7,3,1]])
 row(at(-217,0,PI/2),-60,2.6,'street',[[9,10,4,1],[9,12,3,2]])
 // The end of each run has another public face on the cross street.
 for(const b of street)if(b.n){
  for(const side of [-1,1]){
   const p=from(b,side*(b.w/2+.5),0)
   if(!street.some(q=>q.n&&q!==b&&Math.hypot(p.x-q.x,p.z-q.z)<q.w/2+1))
    (b.ends??=[]).push(side)
  }
 }
 const lot=(kind,x,z,w,d,h,a=0)=>{
  const b=add(at(x,z),w,d,origin.a+a,kind)
  b.h=h
  b.work=true
  return b
 }
 const solid=(b,x,z,w,d,h)=>b.plot.solids.push(block({...axis,a:b.a},x,z,w,d,h,-.5))
 for(const [kind,x,z,w,d,h] of [
  ['signal',69,22.8,7,5.5,6.9],['goods',84,-28,42,15,7.8],
  ['brewery',151,32,40,23,10],
  ['store',-104,-29,28,16,6.5],['store',-67,-28,26,14,8.4]
 ]){
  const b=lot(kind,x,z,w,d,h)
  solid(b,0,0,w,d,h)
 }
 const coal=lot('coal',128,-31,36,22,4)
 for(const x of [-11,0,11])solid(coal,x,1,10,11,4)
 const shop=lot('workshop',46,37,12,26,4.6)
 solid(shop,0,-7,11,10,4.6)
 const square=lot('square',-187,63,18,16,0)
 square.plot.shape.length=0
 solid(square,3,-2,2.4,2.4,5)
 // Set the fog stall back into the square so wagons and cars clear Road 42.
 square.kiosk=at(-187,64.5,2.37)
 const stand=block({...axis,a:square.kiosk.a},0,0,4,1.8,3)
 square.plot.solids.push({...stand,x:square.kiosk.x-square.x,z:square.kiosk.z-square.z})
 // Separate little plots let a saved dig keep its own patch of garden.
 for(const [x,z,n,a] of [[-30,104,7,-.13072],[44,108,6,-.13072],[-153,12,2,0],[60,53.4,5,0],[124,71,3,0]]){
  const edge=at(x,z,a)
  for(let i=0;i<n;i++){
   const p=from(edge,10*i,0)
   const b=add(p,9.6,10.8,origin.a+a,'garden')
   b.work=true;b.h=3
   b.shed=i%2?2.51:-2.51
   solid(b,b.shed,3.23,3.8,3.3,3)
   for(const side of [-1,1])solid(b,side*3.26,-5.3,2.86,.1,1)
   for(const side of [-1,1])solid(b,4.74*side,0,.09,10.7,1.1)
   solid(b,0,5.31,9.6,.1,1.1)
  }
 }
 // Only clear and surface these parcels. They have no grade of their own.
 // The paving takes its levels from the road, survey and neighbouring sills.
 const court=(x,z,w,d)=>{
  for(let i=0;i<w;i+=24)for(let j=0;j<d;j+=24){
   const u=Math.min(24,w-i),v=Math.min(24,d-j)
   const b=lot('paving',x+i+u/2,z+j+v/2,u,v,0)
   b.plot.shape.length=0
   b.u=x+i;b.v=z+j
  }
 }
 court(-219,18,396,58)
 court(-191,76,110,68)
 court(-204,76,13,22)
 court(-81,76,118,40)
 court(37,76,92,48)
 court(-159,0,26,18)
 court(116,0,49,18)
 court(-121,-40,71,22)
 court(58,-46,107,28)
 // Each piece belongs to the same protected parcel as the paving below.
 const tiles=street.filter(b=>b.kind==='paving')
 // Attach the waiting carts and steps to the paving. They withdraw
 // with their own parcel on an occupied save.
 for(const [x,z,a] of [[-99,48,1.61],[-32,58.3,1.84],[43,68.5,-1.53],[-129,44,1.47],[137,55,.51]]){
  const b=tiles.find(b=>x>=b.u&&x<b.u+b.w&&z>=b.v&&z<b.v+b.d)
  const cart=at(x,z,a)
  b.cart=cart
  b.plot.solids.push({x:cart.x-b.x,z:cart.z-b.z,a:cart.a,w:1.5,d:3.4,y:-1,top:1.64})
 }
 for(const [x,z,a] of [[151,54,.27],[134,70,-.31],[154,63,.16]]){
  const b=tiles.find(b=>x>=b.u&&x<b.u+b.w&&z>=b.v&&z<b.v+b.d)
  const p=at(x,z,a)
  const shed={x:p.x-b.x,z:p.z-b.z,a:p.a,w:7,d:4.6,y:0,top:3.5}
  b.plot.solids.push(shed)
  ;(b.sheds??=[]).push({p,shed})
 }
 for(const side of [-1,1]){
  for(const [offset,w] of [[23.5,5],[32.25,12.5]]){
   const z=54,x=side*offset,b=tiles.find(b=>x>=b.u&&x<b.u+b.w&&z>=b.v&&z<b.v+b.d)
   for(let i=0;i<8;i++){
    const p=at(x,z+(i+.5)*.38)
    const step={x:p.x-b.x,z:p.z-b.z,a:p.a,w,d:.381,y:0}
    b.plot.floors.push(step)
    ;(b.steps??=[]).push({step,p,i})
   }
  }
 }
 const roadLine=[[-177,50],[-171,50],[-147,52],[-115,56],[-76,61],[16,73],[99,84],[126,87.5]]
 let prev
 for(let i=1;i<roadLine.length;i++){
  const [u,v]=roadLine[i-1],[x,z]=roadLine[i]
  const n=Math.ceil(Math.hypot(x-u,z-v)/4)
  for(let j=prev?1:0;j<=n;j++){
   const X=u+(x-u)*j/n,Z=v+(z-v)*j/n,p=at(X,Z,atan2(x-u,z-v))
   if(prev){
    const b=tiles.find(b=>X>=b.u&&X<=b.u+b.w&&Z>=b.v&&Z<=b.v+b.d)
    const dx=p.x-prev.x,dz=p.z-prev.z,a=atan2(dx,dz)
    const slab={x:p.x-b.x-dx/2,z:p.z-b.z-dz/2,a,w:8.8,d:Math.hypot(dx,dz)+.06}
    const walks=[-4.4,4.4].map(x=>({...slab,...from(slab,x,0),w:2.38}))
    b.plot.floors.push(slab,...walks)
    b.strips??=[]
    b.strips.push({start:prev,end:p,slab,walks})
   }
   prev=p
  }
 }
 return street
}

export function seatStreet(s,ground){
 for(const b of s.street){
  if(b.kind==='paving'){
   for(const {p,shed} of b.sheds||[]){
    const y=ground(p.x,p.z)
    shed.y=y-.6;shed.top=y+3.52
   }
   for(const {step,p,i} of b.steps||[]){
    const foot=from(p,0,(8-i)*.38)
    step.y=s.y+(ground(foot.x,foot.z)+.12-s.y)*i/8
   }
   if(b.cart){
    b.cart.y=ground(b.cart.x,b.cart.z)+.105
    Object.assign(b.plot.solids[0],{y:b.cart.y-.2,top:b.cart.y+1.68})
   }
   for(const {start,end,slab,walks} of b.strips||[]){
    slab.y=ground(start.x,start.z)+.12
    slab.to=ground(end.x,end.z)+.12
    for(const walk of walks){walk.y=slab.y+.1;walk.to=slab.to+.1}
   }
   continue
  }
  if(b.work){
   b.y=b.plot.y=ground(b.x,b.z)+.13
   if(b.counter)b.counter.y=b.y
   if(b.plot.shape.length)b.plot.shape[0].y=b.y-.18
   continue
  }
  if(b.stand){b.y=b.plot.y=s.y;continue}
  const p=from(b,0,b.d/2)
  const y=b.y=b.plot.y=b.kind==='court'?s.y:ground(p.x,p.z)+.16
  if(b.trade){b.counter.y=y;b.room.y0=y-.1;b.room.y1=y+3.9}
  const shape=b.plot.shape[0]
  shape.y=y-.19
  if(b.kind==='ramp'){
   const rise=s.y-y
   Object.assign(shape,{y:y+rise/2-.26,slope:-rise/b.d})
   b.plot.floors[0].y=rise
   b.plot.floors[0].to=0
   for(let i=1;i<=18;i++)b.plot.floors[i].y=rise*(8-(i-1)%9)/9
  }
 }
}
