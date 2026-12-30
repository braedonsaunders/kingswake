import {moods,takesOver,fierce} from './soundbank.js'
import {asset} from './asset.js'
import {isCurtain} from './streamQueue.js'

const between=([a,b])=>a+Math.random()*(b-a)

// One streamed track. The file is never held in memory as a whole.
class Deck{
 constructor(sound,name,out){
  const {ctx}=sound
  this.name=name;this.v=0
  const audio=this.audio=new Audio(asset('/sound/music/'+name+'.mp3'))
  audio.preload='auto';audio.onerror=()=>{this.dead=true}
  this.node=ctx.createMediaElementSource(audio);this.gain=ctx.createGain();this.gain.gain.value=0
  this.node.connect(this.gain);if(out)this.gain.connect(out)
  audio.play().catch(()=>{this.dead=!ctx||ctx.state==='running'})
 }
 to(v,now,seconds){
  if(Math.abs(v-this.v)<.003)return
  this.v=v;this.gain.gain.cancelScheduledValues(now);this.gain.gain.setTargetAtTime(v,now,seconds/3)
 }
 get left(){return this.audio.duration?this.audio.duration-this.audio.currentTime:Infinity}
 end(now,seconds){
  this.to(0,now,seconds);this.ended=true
  setTimeout(()=>{
   this.audio.pause();this.audio.onerror=null;this.audio.removeAttribute('src');this.audio.load()
   this.node.disconnect();this.gain.disconnect();this.spot?.drop()
  },seconds*1000+500)
 }
}

// The score follows the mood of the moment. All tracks are written around D,
// so one may run into the next. Quiet moods leave room for the lake itself.
export class Score{
 constructor(sound){this.sound=sound;this.mood='none';this.next=0;this.past=[]}
 pick(list){
  const fresh=list.filter(k=>!this.past.slice(-Math.max(1,list.length-1)).includes(k)),from=fresh.length?fresh:list
  const k=from[Math.floor(Math.random()*from.length)]
  this.past.push(k);if(this.past.length>6)this.past.shift()
  return k
 }
 tick(mood='none',level,now){
  const m=moods[mood]
  if(mood!==this.mood){
   const from=this.mood
   this.mood=mood
   if(m.hit&&!fierce(from))this.sting(m.hit,.9)
   if(takesOver(from,mood,this.deck?.name)){
    // Tension leaves slowly. A fight begins at once.
    this.deck?.end(now,fierce(from)&&!fierce(mood)?7:m.ease)
    this.deck=null
    this.next=now+(fierce(from)&&!fierce(mood)?14:fierce(mood)?.25:m.rest&&from!=='none'?4+Math.random()*8:.4)
   }
  }
  let d=this.deck
  if(d&&(d.dead||d.audio.ended||d.left<(m.rest?.4:4))){
   if(d.dead)this.next=now+20
   else this.next=now+(m.rest?between(m.rest):0)
   d.end(now,m.rest?1:4);d=this.deck=null
  }
  if(!d&&!isCurtain()&&m.tracks.length&&level>0&&now>=this.next)d=this.deck=new Deck(this.sound,this.pick(m.tracks),this.sound.music)
  d?.to(level*m.level*(this.dip>now?.35:1),now,d.v?m.ease*.6:m.ease)
 }
 // The band in the inn plays in the room, not in the score.
 play(band,level,now){
  let d=this.band
  if(d&&(!band||d.dead||d.audio.ended||!band.tracks.includes(d.name))){
   const over=d.dead||d.audio.ended
   d.end(now,over?1:3);this.band=d=null
   this.bandNext=now+(band&&over?band.soon?3+Math.random()*5:6+Math.random()*14:band?1.2:0)
  }
  if(!band||level<=0)return
  if(!d&&!isCurtain()&&now>=(this.bandNext||0)){
   d=this.band=new Deck(this.sound,this.pick(band.tracks))
   d.spot=this.sound.place(d.gain,band.at,{r:band.at.r,air:0,near:false,to:this.sound.beds,shut:band.at.shut})
  }
  if(d){d.spot.at=band.at;d.spot.shut=band.at.shut;d.spot.gain=-1;d.to(level*band.v,now,2)}
 }
 async sting(name,v=1){
  const {sound}=this,{ctx}=sound
  if(!ctx||!sound.options.music||sound.options.mute||sound.options.volume===0)return
  try{
   const b=await sound.decode('music/'+name),s=ctx.createBufferSource(),g=ctx.createGain()
   s.buffer=b;g.gain.value=v*.62*sound.options.music/100;s.connect(g).connect(sound.music)
   s.onended=()=>g.disconnect();s.start()
   this.dip=ctx.currentTime+b.duration*.7
  }catch{}
 }
}
