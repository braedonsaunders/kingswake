import {ours} from './clans.js'
import {landSites} from './landSites.js'
// What stands along the roads, and who is there. The yards that sell come from
// the dealers' book; the rest is written here. Where each of them stands was
// found by tools/wayside.mjs and is kept in waySpots.js.
import {spots} from './waySpots.js'
import {dealers} from './dealers.js'
import {plans} from './wayPlans.js'
import {toRoad} from './roads.js'
const own=(p,w)=>Object.values(w?.province?.vehicles||{}).some(v=>v.owner===p.id&&v.kind!=='plane')
const flying=(p,w)=>Object.values(w?.province?.vehicles||{}).some(v=>v.owner===p.id&&v.kind==='plane')
const bring=plane=>(p,w)=>Object.values(w?.province?.vehicles||{}).some(v=>ours(v.owner,p)&&(v.kind==='plane')===plane)
const trade=[{say:'What have you got?',act:'stock'}],keep=[{say:'Can somebody bring mine here?',act:'fetch',when:bring(false)},{say:'What would you give me for mine?',act:'sell',when:own}]
// What each of them says. first is how they greet a stranger.
const said={
 'livery.west':['Rudd’s Livery','“You will want something with legs,” says Tamsin Rudd. She has looked at your boots, and at your face, and gone back to the boots. “Everybody who comes off a boat walks as though the ground owes them something. Come and see who is in.”',
  ['Who is the best of them?','best','“You are asking the wrong way round.” She has her arm over a stall door, and there is a nose in her pocket. “They have all had a look at you already. One of them has made up her mind. I am only here for the money.”'],
  ['Where does the road go?','road','“Out of the gate there is one road, and it cannot settle. North and it is Cairnmarket, and money. West and round and it is Veilwater, and damp. The long one goes up the shore to Lamplighters’ Rest, and it is a day, and there is nobody on it who will not talk to you.”']],
 'livery.elm':['Jessop’s Remounts','“Halt.” You halt. So does everything in the barn. Corporal Jessop looks along the row of ears with satisfaction. “Eleven years in the remounts. I cannot stop saying it, and they cannot stop doing it. What can I show you?”',
  ['Do they all have ranks?','rank','“They had numbers. I would not have it. You cannot ask a number to swim a river.” He lowers his voice. “I have never told the Captain that I was only a corporal.”'],
  ['Where does the road go?','road','“West, Thornweir. East, Driftwood. There is a crossroads by the archery, and people have stood at it for hours. Read the post. That is what it is for.”']],
 'livery.salt':['Petrie & Daughter','“He is not here,” says Nell Petrie. “Whoever told you to ask for my father. He went to buy one horse in Rookhaven, the year before last, and he writes that he is nearly sure about it.” She wipes her hand and holds it out. “I am the Daughter. It is on the sign.”',
  ['Do you manage alone?','alone','“I do now what I did then. The difference is that nobody explains it to me while I am doing it.”'],
  ['Where does the road go?','road','“To Lamplighters’ Rest, past nothing much and then a good deal of it. Or up to Rookhaven. If you see a man there walking round and round a horse, tell him that it is a horse.”']],
 'livery.crown':['The Crewe Mews','Adelaide Crewe looks up from a hoof. It is a very clean hoof. “You have an appointment,” she says. You have not. “You have now. The gentlemen send a man round. The ladies come themselves, and I like the ladies better. Which are you?”',
  ['Did a duke really fall off?','duke','“I said that we do not speak of it.” She puts the hoof down. “He said afterwards that he had <i>dismounted</i>. Over the front.”'],
  ['Where does the road go?','road','“Two gates. The west one goes to Rookhaven, by the painter’s falls. The other goes round to Bellsound, by the old fort at La Vase, and that is the pretty one. My horses know both. You need only sit there.”']],
 'livery.bell':['Dunnock’s Horses','“Listen,” says Silas Dunnock. You listen. There is chewing. “That is the best sound there is. I have a glassworks on one side of me that thinks otherwise.” He takes his cap off to the nearest stall. “Were you wanting to buy one, or only to hear?”',
  ['Do you ever regret selling one?','sorry','“Every one. I write it all down, who took them and where, and in the winter I go round by sleigh and knock.” He considers. “They are always very surprised.”'],
  ['Where does the road go?','road','“Corvenne that way, and Pinefast the other, with the falls at Wasi in between. If you come to a woman asking for a penny to lift a pole, give her the penny. It is a good pole.”']],
 'livery.pine':['Halloran’s Barn','A pitchfork stops. “I heard you from the gate,” says Ingrid Halloran, out of the hay. “You walk like a customer. Come in out of the road. They do not bite, or he does not, and she only does it on Sundays.”',
  ['What is it like, in the camps?','camps','“You get up in the dark and so do they. They go home in the dark and you follow them, because they know the way. I have never once known a horse lose a camp. I have known several men who did.”'],
  ['Where does the road go?','road','“North it goes to Bellsound. West, all the way to Tarnmouth, and that is a long one. You will see the last coach go by. It has not moved in four years, but people still say it.”']],
 'motor.kiln':['Firth’s Motor Works','Two boots stick out from under a roadster. “If it is about the noise,” say the boots, “it is meant to.” Nan Firth comes out after them on a plank with wheels, sits up, and wipes her face with something blacker than her face. “Oh. You are not a neighbour. Good. What do you know about boilers?”',
  ['What happened to Thirteen?','thirteen','“Nothing happened to Thirteen.” She looks up. There is a hole in the roof, neatly boarded over. “Thirteen happened to <i>me</i>.”'],
  ['Is it better than a horse?','horse','“On a road, by a mile. In a bog a horse gets out, and you get out, and the car stays there and costs you money. Stay on the road.”']],
 'motor.crown':['Stroud & Sons','“Do not touch the... ah.” You have touched it. Percival Stroud breathes on the place, and polishes it, and breathes again. “Two in the whole of Corvenne, and one belongs to a man who is afraid of it. You are looking at the future. Mind the oil.”',
  ['Where are the sons?','sons','“There are none,” says Mr Stroud. “It is on the sign because of the bank. Nobody lends money to a man alone in a shed with a boiler. Stroud and <i>Sons</i> is a firm.”'],
  ['Is there anywhere to drive it?','roads','“There are roads right round this lake now, near enough. A horse will take you a day from town to town. In one of these you will be there by lunch, and you will have had to explain it to everybody you passed.”']],
 'hangar.drift':['Vane’s Boathouse','“It does not flap,” says Cordelia Vane, before you can ask. She has said it many times. “People come down here to see it flap.” She has her sleeves rolled up and a pencil behind each ear. Out at the end of the jetty something with a great many wings is pulling at its rope.',
  ['What happened to the first three?','three','“One would not go up. Two would not come down, until it did, all at once. Three was perfect. I got out to look at it, and it left.” She points at the lake with a pencil. “Four has a <b>brake</b>, a <b>float</b> on each side and a <b>letter to my mother</b> in the tool box.”'],
  ['How do you fly it?','how','“Out onto open water. Everything you have, straight ahead, until it stops being a boat. Then pull back, <i>gently</i>. It is the coming down that people get wrong. Level the wings, and let the lake come up to you.”']]
}
const yards=dealers.map(d=>{
 const s={x:d.x,z:d.z,y:d.y,yaw:d.yaw},{mark,...plan}=plans[d.kind](s,d),[talk,first,...asks]=said[d.id]
 return {id:d.id,build:d.kind,way:true,small:true,trade:d.kind,name:d.name,kind:{livery:'Livery stable',motor:'Motor works',hangar:'Flying boats'}[d.kind],talk,...s,...plan,
  far:{livery:'A barn with both its doors open',motor:'A brick shed with two wide doors, and a shine inside them',hangar:'A boathouse, with wings beside it'}[d.kind],
  line:{livery:'Horses and carriages, bought, sold and led out to the gate.',motor:'Steam roadsters, built one at a time and explained at length.',hangar:'It is a boat for nearly all of the time.'}[d.kind],
  marks:[{id:'keeper',...mark,y:0,label:'Talk to '+d.who,talk:{name:d.who+', '+d.role,nodes:{
   first:{text:first,choices:[...trade,...asks.map(([say,to])=>({say,to})),...(d.kind==='hangar'?keep.map(c=>({...c,when:c.act==='fetch'?bring(true):flying})):keep),{say:'Good day to you.',leave:true}]},
   ...Object.fromEntries(asks.map(([,k,text])=>[k,{text}]))
  }}}]}
})
// The rest. kind names the plan and the builder.
const book=[
 {id:'find.horse',kind:'homestead',name:'The Tremblay place',label:'Empty homestead',look:0,dark:true,grown:true,paddock:{x:7.4,z:-1.6,w:10.4,d:10},well:[1,2.6],stack:[-12.2,-3.6,3],
  far:'A log house with no smoke',line:'The door is nailed. The paddock is not.',
  marks:h=>[{id:'door',x:h.x-1.4,z:h.z+h.d/2+.7,y:h.y,reach:2,label:'Read the note on the door',read:['Nailed to the door','To whom it may concern, and to Hazel, who cannot read.<br><br>The soil is a hand deep and we have been through it. We have gone to Alberta with the other Tremblays. They would not take a horse on the train without a ticket, and we had the one ticket over, and it went to the stove.<br><br>She is five. She likes the left ear. <b>Whoever needs her may have her,</b> and must say her name to her at night.<br><br><i>P. Tremblay, and Marie, who is crying</i>']},
   {id:'line',x:-11.6,z:4.3,y:0,reach:1.9,label:'Look at the washing line',read:['The washing line','One sock. It has been out in all weathers for a year, and it is very clean.']}]},
 {id:'find.buggy',kind:'homestead',name:'The Widow Arless',label:'Homestead',look:1,garden:[3.8,-5.6],lean:{x:9,z:-1.6},well:[2,2.4],stack:[-12.2,-3.6,3],line_:[-11.7,3.4],
  far:'Smoke from a log house, and washing',line:'She is owed for eleven weeks of oats.',
  folk:h=>[{id:'arless',name:'Philomena Arless',x:2.6,z:6.1,y:0,a:.2,as:'crone',dye:0x5a3a5e}],
  marks:h=>[{id:'arless',x:2.6,z:6.1,y:0,reach:3,label:'Talk to Philomena Arless',talk:{name:'Philomena Arless, who is owed for oats',nodes:{
   first:{text:'“You are not the doctor,” says Mrs Arless. She sounds as though that is a point in your favour. “He came about my knee, in the spring. He said, may I leave the buggy a moment. He took the noon train.”<br><br>She jerks her head at the lean-to. “<b>That</b> has eaten eleven weeks of oats.”',choices:[{say:'What will you do with it?',to:'do'},{say:'How is the knee?',to:'knee'},{say:'Could you spare a cup of something?',to:'tea',heal:20}]},
   do:{text:'“I will tell you what I will not do, and it is <b>pay for a twelfth week</b>. Take it. Take the horse. If he comes back I will say that they eloped.”'},
   knee:{text:'“Better,” she says, with great bitterness. “It got better by itself. The <i>day after</i>.”'},
   tea:{text:'It is tea, nearly. There is a biscuit in it, on purpose. She watches until you have finished, and then she takes the cup in and you hear her wash it twice.',end:true}
  }}}]},
 {id:'find.car',kind:'limekiln',name:'Mossop’s Lime',label:'Lime kiln',far:'White smoke by the road, and a white man under it',line:'Stone goes in at the top. It comes out at the bottom, and it is angry.',
  folk:()=>[{id:'mossop',name:'Eli Mossop',x:-3.4,z:.4,y:0,a:.5,as:'smith',dye:0xd8d4c6,pose:'tend',turns:true,holds:[[-1,'spade',0,-.55,-.05,0,0,0,1]]}],
  marks:()=>[{id:'mossop',x:-3.4,z:.6,y:0,reach:3.1,label:'Talk to Eli Mossop',talk:{name:'Eli Mossop, who burns lime',nodes:{
   first:{text:'He is white from the hat down, except for the eyes. “Do not stand there,” says Eli Mossop. “Nor there. If it rains, do not stand <i>anywhere</i>.” He leans on the shovel. “You will have come about the car.”',choices:[{say:'Whose is it?',to:'whose'},{say:'What is all this for?',to:'lime'},{say:'I could use some stone.',to:'stone'}]},
   whose:{text:'“He came down that hill with both of his arms up,” says Eli. “Straight across the road and through my fence. He got out. He shook my hand. He <b>walked</b> to Red Kilns, and he has been a cabbage farmer ever since, and I hear that he is happy.”<br><br>“It frightens my mule. If you can make it go, <b>go</b>.”'},
   lime:{text:'“Plaster. Mortar. Privies.” He counts them off on white fingers. “Every chimney between here and Driftwood is standing up because of me. Nobody has ever once looked at a chimney and thought of Eli Mossop.”<br><br>From now on, you find, you will.'},
   stone:{text:'“Broken stone, five crowns the barrow. I would <i>give</i> it to you, but then you would think that there was something wrong with it.”',choices:[{say:'Buy a barrow of stone.',cost:{gold:5},give:{stone:10},to:'sold'},{say:'Another time.',leave:true}]},
   sold:{text:'“Keep it dry,” says Eli. “That is only the stone. But it is a good habit.”',choices:[{say:'And another.',cost:{gold:5},give:{stone:10},to:'sold'},{say:'That will do.',leave:true}]}
  }}},
  {id:'pot',x:-6.4,z:-.6,y:0,reach:2.4,label:'Look into the draw hole',read:['The kiln','It has been alight since April. He sleeps beside it, and gets up every three hours to feed it, like a baby. It is a good deal warmer than a baby, and it has only ever tried to kill him twice.']}]},
 {id:'find.carriage',kind:'posthouse',name:'The Old Post-House',label:'Post-house',far:'A long low house with a carriage under its arch',line:'The mail goes by train now. Somebody forgot to tell the coachman.',
  folk:h=>[{id:'gaspard',name:'Gaspard Roy',x:h.x+2.6,z:h.z+h.d/2+.62,y:h.y,a:0,as:'elder',dye:0x6d2020,pose:'sit',sits:.5}],
  marks:h=>[{id:'gaspard',x:h.x+2.6,z:h.z+h.d/2+1.1,y:h.y,reach:3.2,label:'Talk to Gaspard Roy',talk:{name:'Gaspard Roy, who drove the mail',nodes:{
   first:{text:'He takes out a watch, looks at you, and looks at the watch. “You are four years late,” says Gaspard Roy. “But I am not one to complain. The last bag went out of here on the ninth of October. The <b>train</b> has it now.” He says <i>train</i> the way other people say <i>weasel</i>.',choices:[{say:'What is the coach still doing here?',to:'coach'},{say:'How long did you drive it?',to:'years'},{say:'Do you get many visitors?',to:'sit'}]},
   years:{text:'“Thirty-one years, and never lost a letter. I lost a <i>bishop</i>, once. We went back for him.”<br><br>“They gave me a clock,” he says. “It is a good clock. It tells me when the coach would have gone.”'},
   coach:{text:'“Waiting,” he says. “She wants driving. A coach that stands forgets what it is, and I cannot see the road any more, only the light at the end of it.” He looks at where the coach is, and is not far out. “<b>Take her.</b> Only bring her by, now and then. I will know her by the off wheel.”'},
   sit:{text:'You sit with him for a while. Two people go past in a cart. He gives you their names, and their mothers’ names, and where the axle was made, without turning his head.',end:true}
  }}},
  {id:'ledger',x:h.x-2.4,z:h.z+h.d/2+.9,y:h.y,reach:1.9,label:'Read the way-bill on the wall',read:['Way-bill, 9 October','Bellsound to Pinefast. <b>One bag. Two hens. Mrs Halloran. Nobody else.</b><br><br><i>And in the margin, in a careful hand:</i> Fine and cold. Geese going over. Road good.']}]},
 {id:'find.plane',kind:'hangar',name:'The Heron House',label:'Old boathouse',wreck:true,far:'A boathouse with a hole in its roof, and something moored behind it',line:'Two sisters built it. One of them got as far as the end of the jetty.',
  marks:()=>[{id:'book',x:-1.5,z:4.2,y:0,reach:2.2,label:'Read the work book',read:['The Heron, her book','<b>March.</b> Ribs done. Ada says birch, I say ash. We have used ash. Ada has written <i>birch</i> on it.<br><b>May.</b> Linen on. It hums when the wind is in the north.<br><b>June.</b> Boiler in. It is the kettle, with ambitions.<br><b>August.</b> She floats! She <b>floats!</b><br><b>September.</b> Ada has been asked to be married, in Montreal. I said that she should go. I said that it was only a boat.<br><br><i>The rest of it is empty, except for the last page:</i><br><br>She will fly. I am quite sure of it, and I find that I do not need to see it. <b>If you are standing here, then it was you.</b>']},
   {id:'mugs',x:5.2,z:1.4,y:0,reach:1.7,label:'Look at the two mugs',read:['Two mugs','One says ADA and the other says NOT ADA. They have been washed, and put upside down to dry, and there is a spider who has got on with things.']}]}
]
const rest=book.filter(o=>spots[o.id]).map(o=>{
 const [x,z,y,yaw]=spots[o.id],s={x,z,y,yaw},plan=plans[o.kind](s,o),h=plan.at||{},marks=o.marks(h),folk=o.folk?.(h)||[]
 return {...o,build:o.kind,way:true,small:true,kind:o.label,...s,...plan,mark:undefined,folk,marks}
})
// The way in, from the gate to the nearest of the road. A long one bends a bit.
for(const s of [...yards,...rest,...landSites]){
 // Leave grass on the verge, but keep trunks out of the view across it.
 // In the woods only clear the last few steps up to the find.
 const road=s.gate&&toRoad(s.x,s.z),c=Math.cos(s.yaw),n=Math.sin(s.yaw)
 const x0=road?c*(road.x-s.x)-n*(road.z-s.z):0,z0=road?n*(road.x-s.x)+c*(road.z-s.z):s.house?16:8
 const front=s.house?[s.house,...s.folk,{x:-3.2,z:7}]:s.land?[{x:0,z:0}]:[{x:-5,z:0},{x:0,z:0},{x:5,z:0},...s.marks]
 for(const {x:x1,z:z1} of front)s.clear.push({x0,z0,x1,z1,r:s.land&&!s.house?3.4:4.8,lawn:true,path:true})
 if(!s.gate)continue
 const [x,z,r]=s.gate,q=toRoad(s.x+c*x+n*z,s.z-n*x+c*z)
 if(!q||q.d<.5)continue
 const dx=q.x-s.x,dz=q.z-s.z,u=c*dx-n*dz,v=n*dx+c*dz,bend=q.d>26?q.d*.09:0,mx=(x+u)/2+bend*(v-z)/q.d,mz=(z+v)/2-bend*(u-x)/q.d
 s.dirt=[...s.dirt,...(bend?[[x,z,mx,mz,r],[mx,mz,u,v,r]]:[[x,z,u,v,r]])]
}
export const waySites=[...yards,...rest,...landSites]
