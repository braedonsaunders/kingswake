// Somebody who has heard of you. Comes along on foot, stands where told, and
// carries a board with your name on it, so that everyone knows who to look at.
export const admirer={name:'Tibbs',title:'Your admirer',wet:48,rest:6*2400,afar:46,home:'west',as:'clerk',dye:0xe0a21a,size:.95}
// key: [words, how they are said]
export const cries={
 arrive:['By the loon! By the loon, by the loon, by the loon! It’s you! It’s actually you!','[gasping, overjoyed] '],
 round:['I ran round! The whole lake! I have a stitch!','[out of breath, proud] '],
 swim:['I’ll mind your dry things! You have not left me any dry things!','[shouting across water] '],
 swim2:['Is it cold? It looks cold! You look warm, though! You look very warm!','[shouting across water] '],
 swim3:['That is a new one! I have not seen you do that one!','[calling out, admiring] '],
 fight:['Get them! Get them in the middle!','[shouting, terrified] '],
 fight2:['There’s one behind you! No, that’s me! That’s me!','[shouting, terrified] '],
 won:['I closed my eyes. Did we win?','[whispers] '],
 won2:['I counted. You won by all of them.','[breathless, awed] '],
 found:['You found it! You found it, and I was there!','[overjoyed] '],
 cards:['Three waters! Did you see their face? I have drawn their face.','[delighted] '],
 rest:['This is the best day.','[whispers] '],
 fall:['I can see right down to the — aaaaaah!','[happy, then screaming] '],
 wet:['I can swim! I learned for you! I learned just then!','[spluttering, overjoyed] '],
 other:['Who is that? Is that another one? Mine’s better. Mine’s you.','[suspicious whisper] '],
 night:['It’s dark. I love the dark. Can I hold your sleeve? I’ll hold my own sleeve.','[nervous] '],
 down:['Are you all right? You were very brave. You were very briefly very brave.','[worried] ']
}
// Whatever comes to mind on the way.
export const chatter=[
 ['You walk like somebody who knows where they are going. Do we know where we are going?','[cheerful] '],
 ['That was a very good bit of standing.','[admiring] '],
 ['I have written a song about you. It has your name in it. It is mostly your name.','[shy, proud] '],
 ['If a bear comes, I shall distract it. By running.','[bravely] '],
 ['Is that a loon? No. That was me. I was practising.','[excited, then embarrassed] '],
 ['Can I carry something? I could carry your other boot.','[eager] '],
 ['I told my mother about you. She said, who? So I told her again.','[proud] '],
 ['I have kept the crust from your lunch. It is in the special box.','[confiding] '],
 ['Do you ever look at a tree, and think, I could? I bet you could.','[admiring] '],
 ['I counted your steps. I lost count. It was more than nine.','[delighted] '],
 ['Somebody asked me what you are like. I said, like that, and I pointed.','[proud] ']
]
export const pages={
 meet:'“I saw the whole thing. I was behind a barrel. I have been behind <i>several</i> barrels. What are we doing now? Is it dangerous? I would love it to be dangerous. I would stand well back.”',
 again:'“Yes? What is it? Is it <i>me?</i>”',
 board:'“It has your name on it. So that people know who to look at. I painted it myself. I have painted forty.”',
 wait:'“Here? On this very spot? I shall not move. If a wave comes, I shall simply have a wave on me.”',
 home:'“Of course. You need your space. I’ll be on the quay at Still Water, telling people about you. They have asked me to stop.”',
 come:'“I’ll be right behind you! I’ll be so close behind you that you will hardly know I am there. You will know I am there.”',
 view:'“The view? From right at the very edge? Of course! Nobody else would think to show me the —”',
 theirs:'“I am waiting for <b>$</b>. Do you know them? Do you know them <i>well?</i>”',
 theirsNo:'“You have never — right. Sit down. It takes about a day.”',
 theirsYes:'“What do they <i>eat?</i>”'
}
export const board=name=>String(name||'').trim().toUpperCase().slice(0,16)||'YOU'

// A follower walks the recorded trail. The jump off the pier uses the lake
// clock too, including the instant the person disappears below the surface.
export function admirerAt(p,time){
 const f=p.fan
 if(!f)return
 const key='fan.'+p.id,person={key,name:admirer.name,as:admirer.as,size:admirer.size,saved:true,friend:true,mobile:true}
 if(f.state!=='dunk'){
  const at=f.state==='wait'?f:f.foot
  if(!at)return
  return {...person,x:at.x,y:at.y,z:at.z,angle:-(at.yaw||0),walkSpeed:at.walk||0}
 }
 const {from,fx,fz,x,z}=f
 if(!from)return
 const y=f.edge??from.y,t=Math.max(0,time-f.at),walk=Math.min(3.2,Math.hypot(fx-from.x,fz-from.z)/3.4)
 const angle=Math.atan2(fx-x,z-fz)
 if(t<walk){
  const k=t/walk
  return {...person,x:from.x+(fx-from.x)*k,z:from.z+(fz-from.z)*k,y:from.y+(y-from.y)*k,
   angle:Math.atan2(from.x-fx,fz-from.z),walkSpeed:3.4}
 }
 const u=t-walk-2.5
 if(u<0)return {...person,x:fx,y,z:fz,angle,admire:t-walk}
 const k=u/((2.2+Math.sqrt(4.84+19.6*Math.max(.1,y+.55)))/9.8)
 if(k<1)return {...person,x:fx+(x-fx)*k,z:fz+(z-fz)*k,y:y+2.2*u-4.9*u*u,angle,flail:true,tip:.12+1.5*k}
}
