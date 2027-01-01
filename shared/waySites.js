import {ours} from './clans.js'
// The horse yards beside the roads, and what their keepers have to say. What
// they sell is in the dealers' book.
import {dealers} from './dealers.js'
import {plans} from './wayPlans.js'
import {toRoad} from './roads.js'
const own=(p,w)=>Object.values(w?.province?.vehicles||{}).some(v=>v.owner===p.id&&v.kind!=='plane')
const bring=(p,w)=>Object.values(w?.province?.vehicles||{}).some(v=>ours(v.owner,p)&&v.kind!=='plane')
const trade=[{say:'What have you got?',act:'stock'}],keep=[{say:'Can somebody bring mine here?',act:'fetch',when:bring},{say:'What would you give me for mine?',act:'sell',when:own}]
// What each of them says. first is how they greet a stranger.
const said={
 'livery.west':['Rudd’s Livery','“You will want something with legs. Everybody who comes off a boat walks as though the ground owes them something. Come and see who is in.”',
  ['Who is the best of them?','best','“You are asking the wrong way round. They have all had a look at you already. One of them has made up her mind. I am only here for the money.”'],
  ['Where does the road go?','road','“Out of the gate there is one road, and it cannot settle. North and it is Cairnmarket, and money. West and round and it is Veilwater, and damp. The long one goes up the shore to Lamplighters’ Rest, and it is a day, and there is nobody on it who will not talk to you.”']],
 'livery.elm':['Jessop’s Remounts','“Halt. Eleven years in the remounts. I cannot stop saying it, and they cannot stop doing it. What can I show you?”',
  ['Do they all have ranks?','rank','“They had numbers. I would not have it. You cannot ask a number to swim a river. I have never told the Captain that I was only a corporal.”'],
  ['Where does the road go?','road','“West, Thornweir. East, Driftwood. There is a crossroads by the archery, and people have stood at it for hours. Read the post. That is what it is for.”']],
 'livery.salt':['Petrie & Daughter','“He is not here, whoever told you to ask for my father. He went to buy one horse in Rookhaven, the year before last, and he writes that he is nearly sure about it. I am the Daughter. It is on the sign.”',
  ['Do you manage alone?','alone','“I do now what I did then. The difference is that nobody explains it to me while I am doing it.”'],
  ['Where does the road go?','road','“To Lamplighters’ Rest, past nothing much and then a good deal of it. Or up to Rookhaven. If you see a man there walking round and round a horse, tell him that it is a horse.”']],
 'livery.crown':['The Crewe Mews','“You have an appointment. You have now. The gentlemen send a man round. The ladies come themselves, and I like the ladies better. Which are you?”',
  ['Did a duke really fall off?','duke','“I said that we do not speak of it. He said afterwards that he had <i>dismounted</i>. Over the front.”'],
  ['Where does the road go?','road','“Two gates. The west one goes to Rookhaven, by the painter’s falls. The other goes round to Bellsound, by the old fort at La Vase, and that is the pretty one. My horses know both. You need only sit there.”']],
 'livery.bell':['Dunnock’s Horses','“Listen. That is the best sound there is. I have a glassworks on one side of me that thinks otherwise. Were you wanting to buy one, or only to hear?”',
  ['Do you ever regret selling one?','sorry','“Every one. I write it all down, who took them and where, and in the winter I go round by sleigh and knock. They are always very surprised.”'],
  ['Where does the road go?','road','“Corvenne that way, and Pinefast the other, with the falls at Wasi in between. If you come to a woman asking for a penny to lift a pole, give her the penny. It is a good pole.”']],
 'livery.pine':['Halloran’s Barn','“I heard you from the gate. You walk like a customer. Come in out of the road. They do not bite, or he does not, and she only does it on Sundays.”',
  ['What is it like, in the camps?','camps','“You get up in the dark and so do they. They go home in the dark and you follow them, because they know the way. I have never once known a horse lose a camp. I have known several men who did.”'],
  ['Where does the road go?','road','“North it goes to Bellsound. West, all the way to Tarnmouth, and that is a long one. You will see the last coach go by. It has not moved in four years, but people still say it.”']]
}
const yards=dealers.map(d=>{
 const s={x:d.x,z:d.z,y:d.y,yaw:d.yaw},{mark,...plan}=plans[d.kind](s,d),[talk,first,...asks]=said[d.id]
 return {id:d.id,build:d.kind,way:true,trade:d.kind,name:d.name,kind:'Livery stable',talk,...s,...plan,
  far:'A barn with both its doors open',line:'Horses and carriages, bought, sold and led out to the gate.',
  marks:[{id:'keeper',...mark,y:0,label:'Talk to '+d.who,talk:{name:d.who+', '+d.role,nodes:{
   first:{text:first,choices:[...trade,...asks.map(([say,to])=>({say,to})),...keep,{say:'Good day to you.',leave:true}]},
   ...Object.fromEntries(asks.map(([,k,text])=>[k,{text}]))
  }}}]}
})
// The way in, from the gate to the nearest of the road. A long one bends a bit.
for(const s of yards){
 // Leave grass on the verge, but keep trunks out of the view across it.
 const road=s.gate&&toRoad(s.x,s.z),c=Math.cos(s.yaw),n=Math.sin(s.yaw)
 const x0=road?c*(road.x-s.x)-n*(road.z-s.z):0,z0=road?n*(road.x-s.x)+c*(road.z-s.z):8
 const front=[{x:-5,z:0},{x:0,z:0},{x:5,z:0},...s.marks]
 for(const {x:x1,z:z1} of front)s.clear.push({x0,z0,x1,z1,r:4.8,lawn:true,path:true})
 if(!s.gate)continue
 const [x,z,r]=s.gate,q=toRoad(s.x+c*x+n*z,s.z-n*x+c*z)
 if(!q||q.d<.5)continue
 const dx=q.x-s.x,dz=q.z-s.z,u=c*dx-n*dz,v=n*dx+c*dz,bend=q.d>26?q.d*.09:0,mx=(x+u)/2+bend*(v-z)/q.d,mz=(z+v)/2-bend*(u-x)/q.d
 s.dirt=[...s.dirt,...(bend?[[x,z,mx,mz,r],[mx,mz,u,v,r]]:[[x,z,u,v,r]])]
}
export const waySites=yards
