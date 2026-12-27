// The two ferry keepers. Whoever sails into the West Arm passes between them.
const {PI,sin,cos}=Math
export const tall=58
export const keepersOf=[
 {id:'man',kind:'ferryman',x:-55,z:-83,y:3.4,a:-PI/2-.35,lamp:[.178,.793,-.136],turn:'out'},
 {id:'wife',kind:'ferrywoman',x:58,z:83,y:3.8,a:PI/2-.35,lamp:[.172,.907,-.138],turn:'home'}
]
// A point in a statue's own frame, as fractions of its height.
export const onStatue=(q,x,y,z)=>({x:q.x+tall*(cos(q.a)*x+sin(q.a)*z),y:q.y+tall*y,z:q.z+tall*(cos(q.a)*z-sin(q.a)*x)})
const [man,wife]=keepersOf,light=q=>onStatue(q,...q.lamp)
export const gallery={...onStatue(wife,.172,.822,-.138),r:4.7,hole:2.75}
const front=(q,x,out,y=0)=>({x:q.x+cos(q.a)*x-sin(q.a)*out,z:q.z-sin(q.a)*x-cos(q.a)*out,y})
export const steps=front(wife,-1.5,12.6),bells=keepersOf.map(q=>front(q,5.4,14.2))
const hatch=Math.atan2(wife.x-gallery.x,wife.z-gallery.z)
export const ferrymen={
 id:'ferrymen',name:'The Ferry Keepers',kind:'Colossi',big:true,view:3600,far:'Two great figures holding lights',tall:60,
 line:'One looks out, one looks home. Nobody has passed between them in the dark and felt alone.',
 rumour:'Come home by Hay Narrows after dark. There are two of them, one each side, and they leave the lights on for you.',
 talk:'Two giants at Hay Narrows',
 x:-13400,z:695,y:0,yaw:0,r:155,
 shape:[...keepersOf.map(q=>({x:q.x,z:q.z,r:15,fall:20,y:q.y,mode:'raise'})),...keepersOf.map(q=>({x:q.x,z:q.z,r:13,fall:7,y:q.y}))],
 clear:keepersOf.map(q=>({x:q.x,z:q.z,r:24})),
 beacon:keepersOf.map(q=>({...light(q),colour:0xffb35c,size:26,flame:true})),
 floors:[{...gallery}],
 solids:[
  ...keepersOf.flatMap(q=>[{x:q.x,z:q.z,r:10.6,y:q.y-1,top:q.y+44},{x:q.x,z:q.z,r:6,y:q.y+44,top:q.y+tall}]),
  {x:gallery.x,z:gallery.z,ring:4.55,t:.1,y:gallery.y,top:gallery.y+1.2},{x:gallery.x,z:gallery.z,ring:2.8,t:.1,y:gallery.y,top:gallery.y+3}
 ],
 marks:[
  {id:'verse',...front(wife,2.6,12.4,wife.y),reach:3,label:'Read the words cut in the plinth',read:['The Ferry Keepers','Before there were charts of this water there was one boat, and two people who kept it.<br><br>He rowed. She held the light. When the November wind got up and he was late, she walked out to the point with the lantern and stood there until she could see him, and he stood up in the boat so that she would.<br><br>They were never seen to come ashore the last time. The lights were, though. Every night, one on each side.<br><br><i>SHE LOOKS HOME · HE LOOKS OUT · RING FOR THE BOAT</i>']},
  {id:'climb',...steps,y:wife.y,reach:3,label:'Climb the stair inside her cloak',sound:'wood',go:{x:gallery.x+3.7*sin(hatch),z:gallery.z+3.7*cos(hatch),y:gallery.y,yaw:.4}},
  {id:'down',x:gallery.x+3.9*sin(hatch),z:gallery.z+3.9*cos(hatch),y:gallery.y,reach:1.6,label:'Go back down through her sleeve',sound:'wood',go:{...front(wife,-1.5,14.4),y:wife.y}},
  ...bells.map((q,i)=>({id:'bell'+i,...q,y:keepersOf[i].y,reach:2.6,label:i?'Ring her bell':'Ring his bell',steps:2,start:0,sound:'bell'}))
 ],
 solved:{gate:'called',test:read=>read('bell0')===1&&read('bell1')===1,keep:'fare',card:'ferryman',marks:15,text:'Both bells are ringing · Watch the Narrows after dark'}
}
