// Who sells horses, carts, cars and flying boats, where each of them
// stands until it is sold, and what there is to know about it. A horse is sold
// out of a stall and a car out of a garage. Nothing is for sale in a street.
import {spots} from './waySpots.js'
const {sin,cos,PI,floor,abs}=Math
// The hide and the mane of every coat but the first, which is how they come.
export const coats={bay:null,chestnut:[[.4,.16,.06],[.36,.17,.07]],black:[[.026,.025,.028],[.012,.012,.014]],grey:[[.47,.48,.49],[.17,.17,.18]],dun:[[.46,.33,.17],[.045,.032,.024]],cream:[[.7,.57,.38],[.78,.69,.54]],liver:[[.115,.058,.036],[.07,.036,.022]],roan:[[.33,.25,.24],[.055,.04,.038]]}
export const paints={green:0x164340,red:0x7a1f1c,blue:0x1f3a63,cream:0xd8c79a,plum:0x4a2340,black:0x20242a,yellow:0xc9962c,teal:0x265d63,slate:0x4b5c6e,ochre:0xb56b2a,navy:0x1d3454}
const horse=(name,sex,age,coat,cost,say)=>({name,cost,look:{coat},title:coat+' '+sex+', '+age,say})
const rig=(name,cost,say,look)=>({name,cost,title:'',say,look})
const craft=(name,paint,cost,say)=>({name,cost,title:paint+' floatplane',say,look:{paint}})
// One bay of a yard and whoever stands in it next, one after the other.
const stall=(k,x,z,a,...of)=>({k,kind:'horse',x,z,a,y:.06,of})
const lean=(k,kind,x,z,...of)=>({k,kind,x,z,a:0,y:.02,of})
const car=(k,x,z,a,...of)=>({k,kind:'car',x,z,a,y:k==='show'?0:.06,of})
const slip=(k,x,z,...of)=>({k,kind:'plane',x,z,a:PI,y:null,of})
const L=-6.35,R=-.45,left=PI/2,right=-PI/2
export const yards={
 livery:{r:19.5,out:[[0,8.4],[-4.4,8.4],[4.4,8.4],[-7.6,7.4]],talk:[-3.4,3.6]},
 motor:{r:17.5,out:[[0,7.2],[-4,7.2],[4,7.2]],talk:[2.4,3.4]},
 hangar:{r:22,out:[[-1.6,-40],[10.5,-40],[4.3,-40]],talk:[2.1,8]}
}
const book=[
 {id:'livery.west',port:'west',kind:'livery',name:'Rudd’s Livery',who:'Tamsin Rudd',role:'keeps the livery',as:'goodwife',dye:0x5f4a2e,
  bays:[
   stall('west-horse',L,.1,left,horse('Juno','mare',7,'bay',12,'Stops at every inn. You will learn to like it.'),horse('Barnaby','gelding',9,'chestnut',12,'Afraid of geese. Nothing else, only geese.')),
   stall('west-second',L,-6.1,left,horse('Duchess','mare',5,'grey',18,'Quick, and she knows it. Mind your hat.'),horse('Pocket','gelding',11,'dun',10,'Older than some. Sounder than most.')),
   stall('west-third',R,-3,right,horse('Coal','gelding',6,'black',16,'Does not care for the dark. He thinks somebody is hiding in it.'),horse('Biscuit','mare',8,'cream',15,'She was called Lightning until we had seen her run.')),
   lean('west-buggy','buggy',4.2,-3.6,rig('Rudd’s second buggy',28,'New shafts, old cushions. The horse comes with it. He will not be parted from it.')),
   lean('west-carriage','carriage',7.5,-3.9,rig('The old mail',46,'Carried the post to the coast for nine years. Seats six, or four who have eaten.'))]},
 {id:'livery.elm',port:'elm',kind:'livery',name:'Jessop’s Remounts',who:'Corporal Jessop',role:'looks after the remounts',as:'guard',dye:0x7a2a24,
  bays:[
   stall('elm-stall',L,.1,left,horse('Sergeant','gelding',12,'liver',13,'Nineteen parades and never once out of step.'),horse('Private','gelding',4,'bay',14,'Willing. Has not been told what for.')),
   stall('elm-second',R,-3,right,horse('Trumpet','mare',7,'chestnut',17,'You will find out why.'),horse('Captain','gelding',9,'black',20,'He outranks me and he knows it.')),
   lean('elm-buggy','buggy',4.2,-3.6,rig('The surgeon’s buggy',30,'He took the train. The buggy did not fit.'))]},
 {id:'livery.salt',port:'salt',kind:'livery',name:'Petrie & Daughter',who:'Nell Petrie',role:'the daughter',as:'maid',dye:0x2f5d6b,
  bays:[
   stall('salt-horse',L,.1,left,horse('Salt','mare',6,'grey',15,'Pulled a salt cart until she could walk the road without the cart, or anybody.'),horse('Pepper','mare',6,'roan',15,'Sister to Salt. They do not speak.')),
   stall('salt-second',L,-6.1,left,horse('Alderman','gelding',14,'liver',10,'Slow, fat, and never in his life been wrong about the weather.'),horse('Minnow','mare',4,'dun',18,'Small. So is a match.')),
   stall('salt-third',R,-3,right,horse('Vinegar','gelding',8,'chestnut',11,'I am going to be honest with you. He bites.'),horse('Clover','mare',9,'bay',14,'If you have children, this is the one.')),
   lean('salt-buggy','buggy',4.2,-3.6,rig('Market buggy',27,'Smells of fish on warm days. That is why it is twenty-seven.')),
   lean('salt-carriage','carriage',7.5,-3.9,rig('The wedding carriage',52,'Eleven weddings. Ten of them took.'))]},
 {id:'livery.crown',port:'crown',kind:'livery',name:'The Crewe Mews',who:'Adelaide Crewe',role:'who owns the Mews',as:'captain',dye:0x4a2340,
  bays:[
   stall('crown-horse',L,.1,left,horse('Sovereign','gelding',6,'black',24,'Sixteen hands, and has carried a duke. The duke fell off. We do not speak of it.'),horse('Marchioness','mare',7,'cream',24,'She will expect an apple. It is not a suggestion.')),
   stall('crown-second',L,-6.1,left,horse('Ledger','gelding',8,'bay',18,'A clerk’s horse. Exact.'),horse('Quicksilver','mare',5,'grey',23,'She has been timed. The man who timed her would not sell me the watch.')),
   stall('crown-third',R,-3,right,horse('Tuppence','mare',10,'dun',14,'Everybody’s first horse, and nobody ever sells her back willingly.'),horse('Bishop','gelding',7,'roan',19,'Moves diagonally. It is only in crowds.')),
   lean('crown-buggy','buggy',4.2,-3.6,rig('A doctor’s buggy',34,'Springs by Lavoie. You could carry eggs.')),
   lean('crown-carriage','carriage',7.5,-3.9,rig('The Corvenne mail',58,'Varnished every spring, whether it needs it or not. It never needs it.'))]},
 {id:'livery.bell',port:'bell',kind:'livery',name:'Dunnock’s Horses',who:'Silas Dunnock',role:'who sells horses',as:'elder',dye:0x4d6b3a,
  bays:[
   stall('bell-horse',L,.1,left,horse('Tinker','gelding',9,'roan',13,'Undoes knots. Undoes gates. I found him in the kitchen once, with the lid off the jar.'),horse('Chime','mare',5,'cream',17,'Steps in time to the glassworks. Take her past it before you buy her.')),
   stall('bell-second',R,-3,right,horse('Widow','mare',11,'black',14,'Quiet. Very quiet. She has seen three owners out, all of them old.'),horse('Fiddler','gelding',6,'chestnut',16,'Never still. If you are the same, you will suit.')),
   lean('bell-carriage','carriage',5.6,-3.9,rig('The Mattawa stage',48,'Every bolt in it has been shaken loose and put back by hand. Mine.'))]},
 {id:'livery.pine',port:'pine',kind:'livery',name:'Halloran’s Barn',who:'Ingrid Halloran',role:'who keeps the barn',as:'goodwife',dye:0x7a3f2c,
  bays:[
   stall('pine-horse',L,.1,left,horse('Timber','gelding',7,'bay',14,'Raised in the camps. If a tree comes down he stands still and waits to be told where.'),horse('Moss','gelding',10,'dun',12,'Will stand where you leave him until the moss is on him. He has done it.')),
   stall('pine-second',R,-3,right,horse('Partridge','mare',6,'liver',15,'Goes up all at once. You get used to it.'),horse('Snow','mare',8,'grey',16,'You will lose her in January. Tie something red on her.')),
   lean('pine-buggy','buggy',5.4,-3.6,rig('The cook’s buggy',26,'He drove it to every camp on the south shore. There is a smell of onions. It is a good smell.'))]},
 {id:'motor.kiln',port:'kiln',kind:'motor',name:'Firth’s Motor Works',who:'Nan Firth',role:'who builds them',as:'deckhand',dye:0x31485c,
  bays:[
   car('kiln-first',-5.1,-3.4,0,rig('Number Eleven',195,'The first ten taught me a lot. Eleven has a brake.',{paint:'green'}),rig('Number Fourteen',200,'There is no Thirteen. There was a Thirteen.',{paint:'blue'})),
   car('kiln-second',5.1,-3.4,0,rig('The Red Kiln',215,'Same boiler as the rest. It is the paint that makes it faster.',{paint:'red'})),
   car('show',-6.2,7.1,.5,rig('The one from the window',185,'I drive it on Sundays, so you would have it before Sunday or after.',{paint:'cream'}))]},
 {id:'motor.crown',port:'crown',kind:'motor',name:'Stroud & Sons',who:'Percival Stroud',role:'who has no sons',as:'clerk',dye:0x3a3f4a,
  bays:[
   car('crown-first',-5.1,-3.4,0,rig('Stroud’s Imperial',235,'Two brass lamps, one careful owner. Me.',{paint:'plum'}),rig('Stroud’s Regent',225,'The horn plays one note, but a very good one.',{paint:'black'})),
   car('crown-touring',5.1,-3.4,0,rig('Stroud’s Touring',220,'As far as Bellsound and back on one boiler. I walked beside it, but it did it.',{paint:'blue'}))]},
 {id:'hangar.drift',port:'drift',kind:'hangar',name:'Vane’s Boathouse',who:'Cordelia Vane',role:'who flies it',as:'deckhand',dye:0x7b3b2c,
  bays:[
   slip('drift-plane',4.3,-25,craft('Vane No. 4','cream',230,'One, Two and Three are at the bottom of the lake. Four has been told.'),craft('Vane No. 5','red',245,'Wider floats and a quieter valve. She still smells of varnish.')),
   slip('drift-plane2',-8.5,-26,craft('The Loon','blue',215,'Built for a surveyor who took one look at the wind and bought a mule.'),craft('The Teal','green',225,'Turns tight enough to spill your tea. Do not bring tea.'))]},
 {id:'hangar.west',port:'west',kind:'hangar',name:'Mercer’s Slipway',who:'Hector Mercer',role:'who builds the hulls',as:'smith',dye:0x3b5864,
  bays:[
   slip('west-plane',4.3,-25,craft('West Wind','cream',210,'Cedar ribs and a small boiler. Forgiving if you forget which hand is which.'),craft('Cedar Swift','ochre',220,'Planed down until you can read the newspaper through her floats.')),
   slip('west-plane2',-8.5,-26,craft('Copper Wing','red',240,'Copper-sheathed floats for gravel shoals. Heavy, honest, and loud.'),craft('Jackpine','green',235,'Flew the mail to Oakmere in a gale and came back with a pike in the strut.')),
   slip('west-plane3',17.2,-26,craft('Narrows Flyer','blue',260,'Built for a lumber baron who changed his mind at twelve feet up.'),craft('Bay Runner','slate',255,'Gets off the water before the kettle boils.'))]},
 {id:'hangar.tarn',port:'tarn',kind:'hangar',name:'Lavoie’s Landing',who:'Mireille Lavoie',role:'who keeps the slip',as:'captain',dye:0x3f5e47,
  bays:[
   slip('tarn-plane',4.3,-25,craft('La Mouette','cream',225,'Light on the stick and rides high on a chop. Good for a short bay.'),craft('Tarn Duck','green',215,'Ugly as a boot and floats even when you fill half the hull.')),
   slip('tarn-plane2',17.2,-26,craft('South Shore Special','yellow',250,'Painted so the loggers can spot her through fog. They still duck.'),craft('Marsh Hawk','red',245,'Springs by my brother, floats by me. Lands softer than a feather bed.'))]},
 {id:'hangar.crown',port:'crown',kind:'hangar',name:'Corvenne Air Basin',who:'Arthur Finlay',role:'who runs the basin',as:'clerk',dye:0x253b59,
  bays:[
   slip('crown-plane',4.3,-25,craft('Corvenne Mail','navy',270,'Brass fittings, twin pressure gauges, and a horn nobody up there can hear.'),craft('Crown Express','plum',275,'Ordered for a minister who got as far as the step and remembered a meeting.')),
   slip('crown-plane2',-8.5,-26,craft('North Bay Sovereign','cream',260,'Varnished twice and balanced with a spirit level. Fly her straight.'),craft('The Dispatch','blue',255,'Carries dispatches to Bellsound in six minutes when the train takes an hour.')),
   slip('crown-plane3',17.2,-26,craft('Silver Gull','slate',240,'A working hull in Sunday clothes. Good boiler, no nonsense.'),craft('Kingfisher','teal',245,'Fast off the step and faster back down if you cut the steam.'))]}
]
export const place=(s,x,z)=>({x:s.x+cos(s.yaw)*x+sin(s.yaw)*z,z:s.z-sin(s.yaw)*x+cos(s.yaw)*z})
// Which way a thing on wheels points, when it points along a of the plan.
export const heading=(s,a)=>{const v=PI-(a+s.yaw);return Math.atan2(sin(v),cos(v))}
const at=(s,x,z,a,y)=>({...place(s,x,z),y:y===null?0:s.y+y,yaw:heading(s,a)})
export const dealers=book.filter(d=>spots[d.id]).map(d=>{
 const [x,z,y,yaw]=spots[d.id],s={...d,x,z,y,yaw,r:yards[d.kind].r}
 s.bays=d.bays.map(b=>{const id=b.k==='show'?d.port+'-show':b.k;return {id,kind:b.kind,port:d.port,dealer:d.id,of:b.of,v:0,turn:0,lx:b.x,lz:b.z,...at(s,b.x,b.z,b.a,b.y)}})
 s.out=yards[d.kind].out.map(([u,v])=>at(s,u,v,d.kind==='hangar'?PI:0,d.kind==='hangar'?null:0))
 return s
})
export const dealerById=new Map(dealers.map(d=>[d.id,d]))
// Five of them are nobody's any more. Each has a story to it, and a place.
export const finds=[
 ['elm-horse','horse','find.horse',[7.6,-.6,.5],{name:'Hazel',look:{coat:'dun'}}],['tarn-buggy','buggy','find.buggy',[9,-2.45,0],{name:'The doctor’s buggy'}],['kiln-car','car','find.car',[7.6,4.6,.75],{name:'Number Nine',look:{paint:'green'}}],
 ['pine-carriage','carriage','find.carriage',[6.6,-4,0],{name:'The last mail'}],['bell-plane','plane','find.plane',[4.3,-25,PI],{name:'The Heron',look:{paint:'cream'}}]
].filter(f=>spots[f[2]]).map(([id,kind,site,[u,v,a],of])=>{const [x,z,y,yaw]=spots[site];return {id,kind,find:true,site,of:[{cost:0,title:'',say:'',...of}],v:0,turn:0,...at({x,z,y,yaw},u,v,a,kind==='plane'?null:.02)}})
export const stock=[...dealers.flatMap(d=>d.bays),...finds]
const byId=new Map(stock.map(v=>[v.id,v]))
export const bayById=id=>byId.get(id)
// What stands in a bay now. The next one is not the one that was sold.
export const offer=(w,v)=>{const n=w?.trade?.[v.id]||0,o=v.of[n%v.of.length];return {...v,...o,of:undefined}}
// Sold until the clock takes it off the list, or the yard is gone.
export function vacant(w,v){
 if(w?.sold?.[v.id]!==undefined||w?.wayGone?.includes(v.dealer||v.site))return true
 return false
}
const cells=new Map(),key=(i,j)=>i*4096+j,none=[]
for(const v of stock)for(let i=floor((v.x-10)/64);i<=floor((v.x+10)/64);i++)for(let j=floor((v.z-10)/64);j<=floor((v.z+10)/64);j++){const k=key(i,j);cells.has(k)?cells.get(k).push(v):cells.set(k,[v])}
export const yardStock=(x,z)=>cells.get(key(floor(x/64),floor(z/64)))||none
// What any of them may say over the gate, without what the page tells about it.
export const dealerSays={
 empty:'You have cleaned me out. Come back in half an hour. Something always turns up.',
 last:'This is the last one.',row:'These are the ones that will let you.',
 motors:'They all go. They all stop. It is a question of where.',
 plane:'It is the only one there is, so you will not need long to choose.',
 planes:'Take a look off the jetty. Each one has her own temper.',
 here:'It is here. You are looking at it.',
 gate:'Somebody can have it at the gate before you have finished your sentence. Three crowns, and I do not ask how it got there.',
 jetty:'Somebody can have it at the jetty before you have finished your sentence. Three crowns, and I do not ask how it got there.',
 bring:'I would have to see it. Bring it into the yard, and I will tell you what is wrong with it.',
 horse:'That is that, then. Talk to them. It is only manners.',
 car:'It will be at the gate. Do look at the road now and then.',
 rope:'She is tied with one rope. Take it off before.'
}
export const saysOf=kind=>['empty','here','bring',...kind==='hangar'?['plane','jetty','rope']:kind==='motor'?['motors','gate','car']:['last','row','gate','horse']]
