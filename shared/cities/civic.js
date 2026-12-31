import {block,room,from} from '../plan.js'

// A ring of old public rooms, measured from the square-facing doors.
// The edge of the speaking desk and the run of each pew are shared
// with the drawing, so the centre aisle stays open.
const plans={
 church:['Notre-Dame-des-Deux-Rives',10,4.2,-8,'Le registre des mariages. The same couple signed twice. Once in each parish, to keep both mothers happy.'],
 hall:['Hôtel de ville',7.2,7,-2,'Le canard se présente à la mairie ! The duck in the top hat is running for mayor. He promises a pond on every street.'],
 theatre:['Théâtre des Traversées',11.74,3.4,3.8,'Ce soir, Le maire et le canard. Tonight, The Mayor and the Duck. The duck plays both parts.'],
 market:['Halles du Marché',6,4,-1.5,'Ça vote au marché ! We vote at the market. Get a ballot at city hall, east of the highway.'],
 hotel:['Grand Hôtel',5.6,5.8,-1,'La suite donne sur le marché. Our best suite overlooks the market. The onion auction starts at five.']
}
function pages(kind,text){
 const first={text,choices:[]},nodes={first}
 if(kind==='church'){
  first.choices.push({say:'Where did the bell go?',to:'hotel',need:{shut:'cloche'}})
  nodes.hotel={text:'The tower door is just inside the church, to the left. The iron tongue is gone. Try Au Bon Repos, the little hotel on the north quay.'}
  nodes.after={opens:true,need:{open:'cloche'},text:'Merci ! The whole parish heard it. Both mothers have sent the bill for the wedding.'}
 }else if(kind==='hall'){
  first.choices.push({say:'Take a ballot to the market',flag:'deux-minutes',to:'errand',need:{not:'deux-minutes'}},
   {say:'Deliver the count',once:true,need:{flag:'deux-votes',not:'deux-counted'},give:{gold:7},open:'mayor',flag:'deux-counted',to:'paid'})
  nodes.errand={text:'Mark your ballot at the covered market, west of the highway. Bring the count back here for seven crowns.'}
  nodes.paid={text:'Élu ! The duck wins. His first act as mayor is to ban breadcrumbs. He prefers croissants.'}
  nodes.mayor={opens:true,need:{flag:'deux-counted'},text:'Le maire est au théâtre. The mayor is at the theatre. He plays himself twice a night.'}
  nodes.returning={opens:true,need:{flag:'deux-minutes'},text:'The ballot box is at the covered market. Have you got the count?',choices:first.choices}
 }else if(kind==='market'){
  first.choices.push({say:'Vote for the duck',to:'vote',flag:'deux-votes',need:{flag:'deux-minutes',not:'deux-votes'}},
   {say:'Buy a basket of provisions',cost:{gold:4},give:{food:3}},
   {say:'Vote for his hat',to:'hat',flag:'deux-votes',need:{flag:'deux-minutes',not:'deux-votes'}})
  nodes.hat={text:'Deux voix pour le chapeau ! Two votes for his hat. Fifteen for the duck. Take the count back to city hall.'}
  nodes.vote={text:'Seize voix ! Sixteen votes for the duck, one for his hat. Take the count to city hall.'}
 }else if(kind==='hotel'){
  first.choices.push({say:'Stay until morning',bed:true,cost:{gold:5}},{say:'May I see the suite?',to:'lift'})
  nodes.lift={text:'À droite en entrant. Turn right as you come in. The brass lift goes straight up to the suite.'}
 }else{
  first.choices.push({say:'Raise the curtain',to:'firstAct'})
  nodes.firstAct={text:'The mayor waddles to the lectern. “I have ordered a bridge across this pond.” “It’s a puddle!” “My little girl painted it. Be polite.”',choices:[
   {say:'Applaud the bridge',to:'bridge'},{say:'Call for the duck',to:'duck'}]}
  nodes.bridge={text:'“Adopté !” The mayor lays his hat over the puddle. The whole council walks across it. Curtain.'}
  nodes.duck={text:'“Coin, coin !” The duck drinks the puddle. The minister of bridges resigns. Curtain.'}
 }
 return nodes
}
// The lift opens in the same place on both floors. Its two landings
// are seated with the hotel, including when the ground survey changes.
function marketSuite(b,pin,marks){
 const {plot,a}=b,x=10.32,y=6.4,w=9.6,d=10.2,z=(b.d-d)/2,h=3.63
 const o={...from({x:0,z:0,a},x,z),y,a,w,d}
 const walls=room({...o,top:h,t:.26})
 const at=(u,v)=>from({x:b.x-pin.x,z:b.z-pin.z,a},x+u,z+v)
 const when=()=>!plot.gone
 const lift=-d/2+1.46
 const lower={...at(0,lift+1.17),yaw:Math.PI-a},upper={...lower}
 const up={...at(0,lift),id:'suite',label:'Ride up to the market suite',when,reach:1.78,go:upper}
 const down={...at(0,lift),id:'lobby',label:'Take the lift to the lobby',when,reach:1.78,go:lower}
 const bed={...at(-2.87,-2.66),id:'canopy',label:'Grand Hôtel',when,reach:2.16,talk:{name:'Suite du Marché',nodes:{
  first:{text:'On dort bien ici. You’ll sleep well here. The hotel supplies earplugs for the onion auction.',choices:[
   {say:'Sleep until morning',bed:true,cost:{gold:5}},{say:'Read the guest book',to:'book'}]},
  book:{text:'“Lovely view. I can see my hat from here.” The signature is a muddy webbed foot.'}
 }}}
 plot.floors.push(walls.floor)
 plot.solids.push(...walls.solids,block(o,-2.87,-2.66,2.08,2.69,2.49),
  block(o,2.98,1.95,1.36,1.36,1),block(o,0,lift-.73,2.4,1.46,y+h,0))
 marks.push(up,down,bed)
 b.suite={x,y,z,w,d,h,lift,up,down,lower,upper,bed}
}

export function publicRoom(b,pin,marks){
 const k=b.landmark,plan=plans[k]
 if(!plan)return
 const [name,top,width,z,text]=plan
 const {plot,a,w,d}=b,o={x:0,z:0,a,w,d}
 const walls=room({...o,top,t:.38,doors:[{side:'f',at:0,w:3.2}]})
 plot.floors.push(walls.floor)
 plot.shape.push(walls.cut)
 plot.solids.push(...walls.solids,block(o,0,z,width,.94,1.09))
 const benches=[]
 const seat=(x,z,w,y)=>{
  benches.push({x,z,w,y})
  if(y)plot.floors.push({...from(o,x,z),a,w,d:1.57,y})
  plot.solids.push(block(o,x,z,w,.72,1+y))
 }
 if(k==='church'||k==='theatre'){
  const nave=k==='church'
  for(const side of [-1,1])for(let i=0;i<(nave?10:5);i++)seat(side*(nave?4.75:6.5),nave?-4+i*1.86:-4.7+i*1.57,nave?6.1:9.4,nave?0:i*.19)
 }
 if(k==='church')plot.solids.push(block(o,-8.55,13.72,3.7,1.2,top))
 if(k==='theatre')plot.solids.push(block(o,0,-d/2+2.03,w,4.08,1.21))
 if(k==='hotel')marketSuite(b,pin,marks)
 if(k==='hall')for(const side of [-1,1])for(const v of [.2,3.9])plot.solids.push(block(o,side*12.65,v,15.1,.89,.86))
 b.civic={top,width,z,benches}
 b.room={...walls.dark,y0:0,y1:top}
 b.desk={...from({x:b.x-pin.x,z:b.z-pin.z,a},0,z),id:k,label:name,reach:2.4,when:()=>!plot.gone,talk:{name,nodes:pages(k,text)}}
 marks.push(b.desk)
}
