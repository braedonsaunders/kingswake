// What there is to hear, for whoever cannot or has it turned off: a line at the
// edge of the picture, and which side of you it came from.
const {sin,cos,hypot,atan2}=Math
const once={
 'krell-cry':'A Krell cries out','bone-chimes':'Bone chimes',
 gull:'Gulls',songbird:'A bird sings',raven:'A raven',woodpecker:'A woodpecker at work',owl:'An owl',loon:'A loon calls',wolf:'Wolves, a long way off',heron:'A heron croaks',eagle:'An eagle',bear:'A bear',huff:'Something breathes out',moose:'A moose bellows',blow:'Something blows in the water',
 'scream-her':'Somebody screams','scream-him':'Somebody shouts','panic-deck':'People running on the deck',cockcrow:'A cock crows',moo:'A cow',pig:'A pig',goose:'Geese',goat:'A goat',horse:'A horse',duck:'Ducks',fox:'A fox barks','engine-bell':'The engine bell','ride-crash':'A crash of wood and brass','tug-whistle':'A small steam whistle',valve:'Steam blows off',cargo:'Cargo is loaded',launch:'A ship goes down the slip',clap:'Clapping',squawk:'A hen objects','dog-bark':'A dog barks','dog-whine':'A dog whines',baa:'Sheep','thunder-near':'Thunder, close','thunder-far':'Distant thunder',foghorn:'A horn in the fog','steam-whistle':'A steam whistle',iceboom:'The ice booms',
 'bell-town':'The town bell','bell-ship':'A ship’s bell','bell-alarm':'Alarm bell',bellwatch:'The bell of the watch',bell:'A bell','guard-whistle':'A guard’s whistle',horn:'A horn',
 'cannon-near':'Cannon fire','cannon-far':'Guns, far off','hull-hit':'The hull is hit','hull-smash':'A hull splinters','grape-hit':'Grape rakes a deck','sail-tear':'A sail tears','chain-fly':'Chain shot whirls past','hot-quench':'Hot shot hisses in the lake','ball-by':'A ball goes past','ball-splash':'A ball hits the water','mast-crack':'A mast cracks','run-aground':'The keel grinds on rock',groan:'The hull groans',luff:'A sail flaps empty',quarters:'All hands to quarters',
 'arrow-by':'An arrow goes past',heartbeat:'Your own heart',door:'A door opens','door-shut':'A door shuts',knock:'Knocking',treefall:'A tree comes down',creak:'Wood creaks',rockfall:'Rock falls',cheer:'Cheering',applause:'Applause',aww:'A crowd says “aww”',splash:'A splash',fish:'A fish jumps',growl:'A growl',
 'isle-kettle':'Something gurgles, under the rock','isle-oldman':'A long groan','isle-fiddler':'Three bars of a waltz','isle-miner':'A knock. Then two more','isle-caller':'Somebody calls','isle-howl':'Howling, out of the ground','isle-breath':'The rock breathes out','isle-squelch':'Your boot squelches','isle-name':'Your name'
}
const beds={'isle-organ':'A waltz, over the water',rain:'Rain','rain-roof':'Rain on the roof','rain-canvas':'Rain on the sails',squall:'Wind and driving rain',gale:'The wind gets up',market:'Voices in the market',tavern:'Voices and tankards',fire:'A fire crackles',bonfire:'A bonfire',forge:'A smith at work',harbour:'The noise of a harbour',birds:'Birdsong',pines:'Wind in the pines',crickets:'Crickets',frogs:'Frogs',falls:'Falling water',brook:'Running water',wash:'Water breaking on stones',lap:'Water against the shore',dockyard:'Saws and mallets',deep:'The deep, and nothing else'}
const often={cockcrow:50,moo:45,squawk:9,'cannon-near':5,'cannon-far':8,'arrow-by':3,'dog-bark':9,heartbeat:20,groan:40,luff:12,gull:26,songbird:40,fish:30,creak:25,splash:9,door:6,'door-shut':6}
export function makeSoundCaptions(sound){
 const last=new Map(),was=new Map(),up=[];let box=null
 const on=()=>{const o=sound.options;return o.captions==='on'||(o.captions??'muted')==='muted'&&(o.mute||o.volume===0)}
 function pushLine(text,ms=3600){
  if(!box){box=document.createElement('div');box.id='heard';box.setAttribute('aria-live','polite');document.body.append(box)}
  const e=document.createElement('div');e.textContent=text;box.append(e);up.push(e)
  while(up.length>3)up.shift().remove()
  requestAnimationFrame(()=>e.classList.add('on'));setTimeout(()=>{e.classList.remove('on');setTimeout(()=>{e.remove();const i=up.indexOf(e);if(i>=0)up.splice(i,1)},450)},ms)
 }
 function line(key,text,at,gap){
  const now=performance.now()/1000;if(now-(last.get(key)??-1e9)<gap)return;last.set(key,now)
  const g=sound.game,q=g&&(g.walker||g.p?.ship);let side=''
  if(at&&q&&q.x!==undefined){const dx=at.x-q.x,dz=at.z-q.z,d=hypot(dx,dz),yaw=q.yaw||0;if(d>3){const r=atan2(dx*cos(yaw)+dz*sin(yaw),dx*sin(yaw)-dz*cos(yaw));side=Math.abs(r)>2.4?'behind':r>.45?'right':r<-.45?'left':''}}
  pushLine((side==='left'?'‹  ':'')+text+(side==='right'?'  ›':side==='behind'?', behind you':''),3600)
 }
 return {
  once(k,{v=1,at}={}){if(!once[k]||!on()||sound.game?.mode==='menu'||v<.12)return;line(k,once[k],at,often[k]||14)},
  // One plain directional caption for open-water cues (always shown, even when unmuted).
  cue(text,at,{viewer,suppress=[],secs=4.8}={}){
   if(!text||sound.game?.mode==='menu')return
   const now=performance.now()/1000
   for(const k of suppress)last.set(k,now)
   const g=sound.game,q=viewer||(g&&(g.walker||g.p?.ship))
   let dir=''
   if(at&&q&&q.x!==undefined){
    const dx=at.x-q.x,dz=at.z-q.z,d=hypot(dx,dz),yaw=q.yaw||0
    if(d>3){
     const r=atan2(dx*cos(yaw)+dz*sin(yaw),dx*sin(yaw)-dz*cos(yaw))
     const ar=Math.abs(r)
     dir=ar<.24?'dead ahead':ar<1.1?(r>0?'ahead to the right':'ahead to the left'):ar<2.25?(r>0?'to your right':'to your left'):'behind you'
    }
   }
   pushLine(dir?`${text}, ${dir}`:text,Math.round(secs*1000))
  },
  // Noises that go on are only mentioned when they begin.
  beds(plan,spots){for(const k in beds){const v=plan[k]||0,b=was.get(k)||0;if(v>.07&&!b){was.set(k,1);if(on())line(k,beds[k],spots[k],70)}else if(v<.025&&b)was.set(k,0)}},
 }
}
