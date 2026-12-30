import {from} from '../plan.js'

// A reading belongs to one player. The sound of the bell belongs to
// both banks. Recheck the clues on the choices that change the world.
export function story(kind,nodes){
 const ask=(say,to,more={})=>nodes.first.choices.push({say,to,...more})
 if(kind==='hotel'){
  ask('Who took the clapper?','quiet',{flag:'deux-quiet',need:{shut:'cloche'}})
  nodes.quiet={text:'C’est de ma faute. I paid for one quiet morning. Now both papers blame the other bank. Read them at La Rive.'}
  nodes.done={opens:true,need:{open:'cloche'},text:'Ça sonne encore ! There goes the bell again. I’ve put earplugs on every pillow.',choices:nodes.first.choices}
 }
 if(kind==='press'){
  ask('Read the north edition','north',{flag:'deux-north'})
  ask('Read the south edition','south',{flag:'deux-south'})
  const both=['deux-north','deux-south']
  const third={say:'Hold both pages to the light',to:'receipt',need:{flag:both}}
  nodes.first.choices.push(third)
  nodes.north={text:'SOUTH BANK STEALS OUR BELL. Witness saw two men carry a heavy parcel down the steps.',choices:[
   {say:'Turn to the south edition',to:'south',flag:'deux-south'},third]}
  nodes.south={text:'NORTH BANK HIDES OUR BELL. Witness saw the same two men bring an empty sack back up.',choices:[
   {say:'Turn to the north edition',to:'north',flag:'deux-north'},third]}
  nodes.receipt={text:'The ink on the backs lines up. A receipt for one iron boat anchor, paid for with a night at Au Bon Repos.',choices:[
   {say:'Trace the hotel’s receipt to Au Petit Mât',flag:'deux-sling',to:'sling',need:{flag:[...both,'deux-quiet'],shut:'cloche'}},
   {say:'Where is the hotel?',to:'west'}]}
  nodes.west={text:'Juste à côté. Next door, to the west. Ask who paid for the silence.'}
  nodes.sling={text:'C’est le battant ! The anchor is the clapper. Ask the chandlery to haul it up.'}
 }
 if(kind==='tailor'){
  ask('Can you put my pocket back?','pocket',{once:true,flag:'deux-pocket',give:{gold:1}})
  nodes.pocket={text:'Tiens, voilà ta poche. Your pocket’s back. Found a crown in the lining, too.'}
 }
 if(kind==='clock'){
  ask('Wait for noon on the tall clock','late',{flag:'deux-late',need:{not:'deux-early'}})
  ask('Trust the red clock','early',{flag:'deux-early'})
  nodes.late={text:'T’as manqué le traversier. You missed the ferry. The tall clock keeps time for the funeral parlour. Nobody there’s in a hurry.',choices:[{say:'Set my watch by the red one',flag:'deux-early',to:'early'}]}
  nodes.early={text:'Juste à temps. Right on time. Catch the ferry by the red post on the lower quay.'}
  nodes.next={opens:true,need:{flag:'deux-early'},text:'On est à l’heure. You’re on ferry time now. Look for the red post on the lower quay.'}
 }
 if(kind==='chandler'){
  ask('Try a slipknot on the iron weight','slip')
  ask('Tie a bowline and pull','hold',{flag:'deux-knot'})
  const lift={say:'Haul up the clapper',to:'iron',flag:'deux-iron',need:{flag:['deux-knot','deux-sling'],shut:'cloche',not:'deux-iron'}}
  nodes.first.choices.push(lift)
  nodes.slip={text:'Plouf ! The weight splashes back in. Try a fixed loop.',choices:[{say:'Tie a bowline',to:'hold',flag:'deux-knot'}]}
  nodes.hold={text:'Ça tient ! The knot holds. That’s a church stamp on the iron. Have you got the receipt from La Rive?',choices:[lift]}
  nodes.iron={text:'Monte au clocher. Take the clapper up the tower at Place de la Cloche. The tower door is on your left as you go in.'}
 }
}

export function belfry(b,pin,marks){
 const at=(x,z)=>from({x:b.x-pin.x,z:b.z-pin.z,a:b.a},x,z)
 const open=()=>!b.plot.gone
 const bottom={...at(-8.55,15.66),yaw:b.a},top={...at(0,10.28),yaw:-b.a}
 const bell={...at(0,8),id:'clapper',when:open,label:'Church bell',reach:2.6,talk:{name:'La Cloche',nodes:{
  done:{opens:true,need:{open:'cloche'},text:'The clapper hangs in its place. Someone has scratched “No refunds” on the yoke.'},
  first:{text:'The bell has no tongue. The only quiet place in town is Au Bon Repos.',choices:[
   {say:'Hang the clapper and ring the bell',to:'ring',open:'cloche',need:{flag:'deux-iron',shut:'cloche'}}]},
  ring:{text:'Les deux rives l’entendent. Both banks can hear it. So can every guest at the hotel.'}
 }}}
 const up={...bottom,id:'ascend',when:open,label:'Climb the bell tower',go:top}
 const down={...at(-2.38,10.1),id:'descend',when:open,label:'Return to the square',go:bottom,reach:1.35}
 marks.push(bell,up,down)
 b.tower={bell,up,down,top,bottom}
 const o={x:0,z:0,a:b.a}
 const floor=b.h+15
 const point=(x,z)=>({...from(o,x,z),a:o.a})
 b.plot.floors.push({...point(0,8),w:7,d:7,y:floor})
 for(const side of [-1,1]){
  b.plot.solids.push({...point(3.42*side,8),w:.18,d:7,y:floor,top:floor+1.2},
   {...point(0,8+3.42*side),w:7,d:.18,y:floor,top:floor+1.2})
 }
}

// The two red posts are a pair. If an earlier mooring claims either
// landing, never send somebody to a quay that isn't there.
export function ferry(quays,pin,marks){
 const north=quays.find(q=>q.x>-90&&q.x<-75&&q.z<0)
 const south=quays.find(q=>q.x>-90&&q.x<-75&&q.z>0)
 const when=()=>!north.plot.gone&&!south.plot.gone
 const post=(q,other,id,yaw)=>{
  q.ferry=true
  const at=(o,x)=>from({x:o.plot.x-pin.x,z:o.plot.z-pin.z,a:o.a},x,0,o.y)
  marks.push({...at(q,0),id,when,label:'Take the ferry',needs:'deux-early',shut:'You missed it. Ask at À la Bonne Heure about the red clock.',go:{...at(other,-1.5),yaw}})
 }
 post(north,south,'southbound',Math.PI)
 post(south,north,'northbound',0)
}
