// What there is to hear, without touching the browser. The tools that record
// the voices and the tests read this file too.
import {watches} from '../shared/justice.js'
import {isAmbientVoice} from '../shared/voiceBase.js'

// Text is the address of a spoken line. A line that was rewritten after it
// was recorded has a new address, so the game stays silent instead of wrong.
export function plain(text){
 let s=String(text??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
 if(s.startsWith('“')&&s.indexOf('”')===s.length-1)s=s.slice(1,-1).trim()
 return s
}
export function lineKey(text,voice=''){
 let a=0xdeadbeef,b=0x41c6ce57
 for(const c of (voice?voice+'|':'')+plain(text)){
  const n=c.codePointAt(0)
  a=Math.imul(a^n,2654435761);b=Math.imul(b^n,1597334677)
 }
 a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909)
 b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909)
 return (4294967296*(2097151&b)+(a>>>0)).toString(36)
}

// Keep a replacement in the same streaming bucket as the plain text.
export const partKey=(text,slot)=>lineKey(text,slot)+lineKey(text).slice(-1)

// Two lines are started by name.
export const story={
 arrival:['narrator','They came by night, through solid rock, and they took everybody. You were out on the water.'],
 steel:['Bryn','Listen to that ring. That’s good steel.']
}

// Six people speak for the eighteen watches. Neighbours never share one.
export const watchVoice={powder:'watch-quay',
 west:'watch-quay',oak:'watch-north',veil:'watch-abbey',thorn:'watch-fort',cairn:'watch-pine',elm:'watch-gate',
 lamp:'watch-quay',saint:'watch-abbey',salt:'watch-gate',kiln:'watch-north',rook:'watch-fort',white:'watch-abbey',
 crown:'watch-fort',bell:'watch-quay',pine:'watch-pine',tarn:'watch-gate',drift:'watch-north',ash:'watch-pine'
}
export const watchLines=[
 'That was your last warning. Stand down and answer the charge!',
 'That’s better. Go in peace.',
 'I know that face. There’s a warrant out for you.',
 'Surround them! Watch that weapon!',
 'Last chance! Drop it and show me your hands!',
 'Keep your hands clear. Pay the fine or come quietly.',
 'Loose another arrow and I’ll have you in irons!',
 'One more swing and you’ll answer to the watch!',
 'Get that arrow off them! Lower the bow!',
 'Ease the string. There’s no hunting here.',
 'I said stow it. I won’t ask again.',
 'Watchman down! Bring a litter!'
]
export const watchPorts=voice=>Object.keys(watches).filter(id=>watchVoice[id]===voice)

// ---- What each key plays -------------------------------------------------
// of: recordings that take turns   v: level   r: how far it carries (metres)
// ui: never placed in the world    air: share of open-air echo
const b=(of,v,r=23,more)=>({of:of.split(' '),v,r,...more})
const cries=['pain-her','pain-him','winded-her','winded-him','dying-her','dying-him']
// Looping beds use the recording's loop points, outside the bank of one-shot hits.
export const wheelBeds={board:'ride-board',snow:'ride-snow',water:'wash'}
export const bank={
 croak:b('frogs',.45,19),'elk-call':b('moose',.36,145),'coyote-call':b('wolf',.23,156),
 'swan-call':b('goose',.41,134),'falcon-call':b('eagle',.31,132),'osprey-call':b('eagle',.32,126),
 ...Object.fromEntries(cries.map(k=>[k,b(k,.84,58,{late:1})])),
 'step-grass':b('step-grass',.15,17),'step-forest':b('step-forest',.17,17),'step-wood':b('step-wood',.2,20),'step-board':b('step-board',.17,14),
 'step-stone':b('step-stone',.17,20),'step-gravel':b('step-gravel',.14,18),'step-sand':b('step-sand',.13,14),'step-shallow':b('step-shallow',.2,20),
 step:b('step-grass',.15,17),wood:b('step-wood',.2,20),gravel:b('step-gravel',.14,18),
 clash:b('clash',.52,46,{air:.3}),parry:b('parry',.56,50,{air:.35}),block:b('block',.5,40,{air:.25}),flesh:b('flesh gore',.5,30),armor:b('armor',.4,34),
 'draw-cut':b('draw-cut',.48,18),
 'draw-heavy':b('draw-heavy',.48,18),
 'draw-point':b('draw-point',.48,18),
 'draw-false':b('draw-false',.48,18),
 'draw-shove':b('draw-shove',.48,18),
 'draw-pair':b('draw-pair',.48,18),
 'lock-cock':b('lock-cock',.48,18),
 'paper-charge':b('paper-charge',.48,18),
 'powder-pour':b('powder-pour',.48,18),
 'rod-seat':b('rod-seat',.48,18),
 'gun-cock':b('lock-cock',.46,16),'gun-paper':b('paper-charge',.46,12),'gun-pour':b('powder-pour',.4,10),'gun-rod':b('rod-seat',.34,14),'gun-ram':b('rod-seat',.5,16),
 'gun-lever-open':b('gun-lever-open',.49,14),'gun-lever-close':b('gun-lever-close',.48,14),'gun-case-out':b('gun-case-out',.32,10),'gun-case-land':b('gun-case-land',.32,8),
 'gun-break':b('gun-break',.36,14),'gun-shut':b('gun-shut',.54,16),'gun-drum-out':b('gun-drum-out',.46,12),'gun-drum-in':b('gun-drum-in',.46,12),'gun-spin':b('gun-spin',.34,10),
 'gun-block-open':b('gun-block-open',.48,12),'gun-block-close':b('gun-block-close',.47,12),'gun-gate':b('gun-gate',.34,10),'gun-shell':b('gun-shell',.31,10),
 'gun-hammer':b('gun-hammer',.48,14),'gun-dry':b('gun-dry',.34,8),'gun-slide':b('gun-slide',.31,10),
 'repeater-fire':b('repeater-fire',.64,78,{air:.2}),
 'pistol-fire':b('pistol-fire',.64,78,{air:.2}),
 'musket-fire':b('musket-fire',.64,78,{air:.2}),
 'scatter-fire':b('scatter-fire',.64,78,{air:.2}),
 'rifle-fire':b('rifle-fire',.64,78,{air:.2}),
 swing:b('swing',.3,16),'swing-heavy':b('swing-heavy',.42,22),thump:b('thump',.5,28),'last-blow':b('last-blow',.62,40,{air:.2}),glint:b('glint',.34,14),'sword-drop':b('sword-drop',.42,26),heartbeat:b('heartbeat',.62),collapse:b('collapse',.5,32),
 'bow-draw':b('bow-draw',.2,8),'bow-loose':b('bow-loose',.42,34,{air:.2}),'arrow-wood':b('arrow-wood',.45,34),'arrow-earth':b('arrow-earth',.36,26),
 'arrow-flesh':b('arrow-flesh',.46,30),'arrow-by':b('arrow-by',.5,16),draw:b('draw',.34,20),sheathe:b('sheathe',.3,16),
 chop:b('axe',.5,60,{air:.35}),axe:b('axe',.5,60,{air:.35}),creak:b('creak',.45,60,{air:.3}),fall:b('treefall',.72,120,{air:.4,late:1}),
 treefall:b('treefall',.72,120,{air:.4,late:1}),split:b('split',.5,50,{air:.3}),metal:b('pick',.42,50,{air:.35}),pick:b('pick',.42,50,{air:.35}),
 dig:b('dig',.36,26),bank:b('pour',.36,24),pour:b('pour',.36,24),rockfall:b('rockfall',.55,60),shatter:b('rockfall shatter',.5,50),
 build:b('hammer',.4,52,{air:.35}),hammer:b('hammer',.4,52,{air:.35}),saw:b('saw',.32,36),rotary:b('rotary',.4,30),
 'cannon-near':b('cannon-near',.92,420,{air:.25,late:1}),'cannon-far':b('cannon-far',.62,2600,{late:1}),cannon:b('cannon-near',.8,420,{late:1}),
 cast:b('bolt',.52,220),bolt:b('bolt',.52,220),'ball-splash':b('ball-splash',.55,240),whistle:b('ball-by',.6,60),'ball-by':b('ball-by',.6,60),
 'hull-hit':b('hull-hit',.78,360,{air:.2}),'hull-smash':b('hull-smash',.95,420,{air:.12}),'grape-hit':b('grape-hit',.7,260,{air:.12}),'sail-tear':b('sail-tear',.72,300,{air:.12}),'chain-fly':b('chain-fly',.5,120),'hot-quench':b('hot-quench',.55,200),splinter:b('hull-hit',.72,360,{air:.2}),'mast-crack':b('mast-crack',.8,360,{late:1}),
 sail:b('sail',.5,120,{late:1}),furl:b('furl',.4,90,{late:1}),canvas:b('furl',.3,40),rope:b('rope',.22,26),luff:b('luff',.34,60),
 'anchor-drop':b('anchor-drop',.55,90,{late:1}),'anchor-raise':b('anchor-raise',.42,70,{late:1}),anchor:b('rope',.24,40),
 groan:b('groan',.3,40,{late:1}),grapple:b('grapple',.55,160),'run-aground':b('run-aground',.7,120,{late:1}),
 pipe:b('pipe',.3,90,{late:1}),quarters:b('quarters',.4,120,{late:1}),cheer:b('cheer',.4,180,{late:1,air:.3}),heave:b('heave',.3,60,{late:1}),
 horn:b('horn',.55,1500,{late:1,air:.5}),'bell-ship':b('bell-ship',.26,60,{late:1}),'bell-town':b('bell-town',.36,420,{late:1,air:.2}),
 'bell-alarm':b('bell-alarm',.42,200,{late:1,air:.3}),bellwatch:b('bell-town',.36,420,{late:1}),
 door:b('door',.36,24),'door-shut':b('door-shut',.36,24),chest:b('chest',.42,22),coin:b('coin',.3,16),page:b('page',.16,10),cloth:b('cloth',.16,10),
 splash:b('splash',.42,40),plunge:b('plunge',.55,50),bubbles:b('bubbles',.34,14),plop:b('plop',.36,30),fish:b('fish',.3,50),
 gull:b('gull',.26,150,{late:1,air:.3}),songbird:b('songbird',.2,70,{late:1,air:.2}),raven:b('raven',.24,140,{late:1,air:.4}),
 woodpecker:b('woodpecker',.22,130,{late:1,air:.5}),owl:b('owl',.26,150,{late:1,air:.4}),loon:b('loon',.26,600,{late:1,air:.4}),
 wolf:b('wolf',.22,900,{late:1,air:.3}),'thunder-near':b('thunder-near',.95,2000,{late:1}),'thunder-far':b('thunder-far',.7,6000,{late:1}),
 thunder:b('thunder-far',.7,6000,{late:1}),hit:b('flesh gore',.5,30),strike:b('strike',.44,20),tools:b('tools',.3,14),haul:b('rope haul',.34,30),
 food:b('food',.38,16),toll:b('toll',.34,60,{late:1}),success:b('success',.34,20,{late:1}),catch:b('catch',.42),landed:b('landed',.42),snap:b('snap',.42),
 pluck:b('pluck',.36),reel:b('reel',.36),
 gate:b('gate',.62,120,{late:1,air:.3}),stone:b('stone',.5,40,{late:1}),bell:b('bell',.5,900,{late:1,air:.4}),match:b('match',.34,14),pan:b('pan',.6,160,{air:.5}),
 'dog-bark':b('dog-bark',.6,90,{late:1,air:.3}),'dog-whine':b('dog-whine',.4,26,{late:1}),'dog-pant':b('dog-pant',.34,14,{late:1}),'glass-open':b('glass-open',.28,10),'glass-shut':b('glass-shut',.28,10),slap:b('slap',.5,200,{late:1,air:.4}),huff:b('huff',.52,60,{air:.2}),bear:b('bear',.7,140,{late:1,air:.25}),clatter:b('clatter',.55,120,{late:1,air:.3}),moose:b('moose',.42,420,{late:1,air:.4}),
 hiss:b('hiss',.4,24),lantern:b('lantern',.34,16),card:b('card',.4,14),cardslap:b('cardslap',.5,18),iceboom:b('iceboom',.62,200,{late:1,air:.4}),flies:b('flies',.42,30,{late:1}),foghorn:b('foghorn',.55,300,{late:1,air:.4}),gust:b('gust',.55,120,{late:1}),munch:b('munch',.55,40,{late:1}),shuffle:b('shuffle',.4,14,{late:1}),burner:b('burner',.5,60,{late:1}),
 knock:b('knock',.5,24,{late:1}),sizzle:b('sizzle',.5,24,{late:1}),rush:b('rush',.5,20,{late:1}),
 'hoof-snow':b('hoof-snow',.42,40),'hoof-board':b('hoof-board',.39,65),
 'ride-crash':b('ride-crash',.62,120,{late:1}),'ride-bump':b('ride-bump',.42,50),'ride-skid':b('ride-skid',.42,70),hoof:b('hoof',.42,50),'hoof-road':b('hoof-road',.4,60),
 'engine-bell':b('engine-bell',.5,60),valve:b('valve',.5,160,{late:1,air:.3}),'tug-whistle':b('tug-whistle',.55,1400,{late:1,air:.4}),cargo:b('cargo',.5,60),launch:b('launch',.6,200,{late:1}),
 thud:b('thud',.45,30),map:b('map',.4,14),stamp:b('stamp',.5,16),founded:b('founded',.6,200,{late:1}),clap:b('clap',.45,50,{late:1}),stomp:b('stomp',.4,40,{late:1}),lift:b('lift',.34,12),set:b('set',.34,14),lock:b('lock',.45,18),
 pig:b('pig',.4,60,{late:1}),goose:b('goose',.42,140,{late:1,air:.3}),goat:b('goat',.4,110,{late:1,air:.3}),horse:b('horse',.45,90,{late:1}),duck:b('duck',.34,120,{late:1,air:.2}),fox:b('fox',.4,420,{late:1,air:.4}),feed:b('feed',.4,26,{late:1}),milk:b('milk',.36,18,{late:1}),hay:b('hay',.34,20,{late:1}),shears:b('shears',.36,20,{late:1}),
 'scream-her':b('scream-her',.42,90,{air:.2}),'scream-him':b('scream-him',.42,90,{air:.2}),'panic-deck':b('panic-deck',.5,80,{late:1}),
 'steam-whistle':b('steam-whistle',.6,3200,{late:1,air:.4}),aww:b('aww',.45,120,{late:1}),applause:b('applause',.5,140,{late:1}),
 'guard-whistle':b('whistle',.5,160,{late:1,air:.4}),snatch:b('snatch',.5,16,{late:1}),mark:b('mark',.5,200,{late:1}),wings:b('wings',.42,50,{late:1}),squirrel:b('squirrel',.4,46,{late:1}),bats:b('bats',.34,36,{late:1}),
splutter:b('splutter',.5,24,{late:1}),
 note0:b('note0',.56,320,{late:1,air:.35}),note1:b('note1',.56,320,{late:1,air:.35}),note2:b('note2',.56,320,{late:1,air:.35}),note3:b('note3',.56,320,{late:1,air:.35}),
 'krell-cry':b('eagle',.58,140,{late:1,air:.4}),'bone-chimes':b('bell-ship',.26,19,{late:1}),
 eagle:b('eagle',.34,520,{late:1,air:.4}),heron:b('heron',.5,260,{late:1,air:.4}),baa:b('baa',.36,120,{late:1,air:.3}),blow:b('blow',.42,120,{late:1,air:.3}),otter:b('otter',.36,90,{late:1,air:.3}),
 collar:b('bell-ship',.27,29,{late:1}),cluck:b('cluck',.3,26,{late:1}),squawk:b('squawk',.46,50,{late:1,air:.3}),cockcrow:b('cockcrow',.42,420,{late:1,air:.35}),moo:b('moo',.4,340,{late:1,air:.35}),
 chitter:b('chitter',.36,50,{late:1}),spray:b('spray',.5,40,{late:1}),plod:b('plod',.36,40,{late:1}),
 'isle-kettle':b('isle-kettle',.5,46,{late:1}),'isle-oldman':b('isle-oldman',.62,120,{late:1,air:.2}),'isle-fiddler':b('isle-fiddler',.5,70,{late:1}),'isle-miner':b('isle-miner',.62,90,{late:1}),'isle-caller':b('isle-caller',.42,60,{late:1}),
 'isle-howl':b('isle-howl',.6,1700,{late:1,air:.35}),'isle-breath':b('isle-breath',.42,60,{late:1}),'isle-squelch':b('isle-squelch',.34,14,{late:1}),'isle-name':b('isle-name',.6,14,{late:1}),
 treasure:b('treasure',.6,40,{late:1}),'echo-wake':b('echo-wake',.62,60,{ui:1,late:1})
}
// What should be ready before it is needed.
export const sets={
 angling:['swing','plop','strike','reel','lock','fish','slap','bubbles','splash','catch','landed','snap'],
 proof:['cannon-near','cannon-far','ball-splash','bell-town','knock'],
 spells:['match','hiss','metal','bone-chimes','lantern','cloth','rope'],
 foot:[...cries,'flesh','thump','step-grass','step-forest','step-wood','step-stone','step-gravel','page','swing'],
 fight:['draw-cut', 'draw-heavy', 'draw-point', 'draw-false', 'draw-shove', 'draw-pair', 'lock-cock', 'paper-charge', 'powder-pour', 'rod-seat', 'pistol-fire', 'musket-fire', 'scatter-fire', 'rifle-fire','gun-lever-open','gun-lever-close','gun-case-out','gun-case-land','gun-break','gun-shut','gun-drum-out','gun-drum-in','gun-spin','gun-block-open','gun-block-close','gun-gate','gun-shell','gun-hammer','gun-dry','gun-slide','repeater-fire','clash','parry','block','flesh','armor','swing-heavy','thump','collapse','bow-loose','arrow-wood','arrow-earth','arrow-flesh','arrow-by','last-blow','glint','sword-drop','heartbeat'],
 sea:['cannon-near','cannon-far','ball-splash','ball-by','hull-hit','hull-smash','grape-hit','sail-tear','chain-fly','hot-quench','bolt']
}

// ---- Music ---------------------------------------------------------------
// level: how loud   ease: seconds of crossfade when it takes over
// rest: silence between two tracks (none: it goes on without a gap)
export const moods={
 menu:{tracks:['farwater'],level:.8,ease:4,rest:[2,4]},
 calm:{tracks:['reeds','longshore','meadow','bench','relieved','whitecity','goldleaf','firstlight','clay','heronry','greatpines'],level:.6,ease:6,rest:[6,18],soft:true},
 rain:{tracks:['raindrops','relieved','reeds','bench','heronry'],level:.58,ease:7,rest:[8,20],soft:true},
 night:{tracks:['embers','stars','marshlight','whitecity','lanterns','northwater','hearth','moonpath'],level:.6,ease:7,rest:[8,22],soft:true},
 sail:{tracks:['leeward','farwater','wing','shoals','slowfreight','whitecaps'],level:.62,ease:6,rest:[5,14]},
 steam:{tracks:['paddlewheel','slowfreight','farwater'],level:.6,ease:6,rest:[5,14]},
 haven:{tracks:['haven','fair','cards','quayside','lanes','meadow','longshore','scales'],level:.54,ease:6,rest:[6,16]},
 evening:{tracks:['lanterns','haven','cards','lanes','nipissing','hearth'],level:.54,ease:6,rest:[6,16]},
 build:{tracks:['raise','clay','meadow'],level:.56,ease:6,rest:[5,12],soft:true},
 storm:{tracks:['gale','squall'],level:.58,ease:5,rest:[3,8]},
 tension:{tracks:['watchfire','greywater','footprints'],level:.54,ease:3},
 skirmish:{tracks:['bramble','iron','thicket'],level:.6,ease:1.1,hit:'st-battle'},
 // Something with teeth. It starts with the charge, not with the first bite.
 beast:{tracks:['thicket','bramble'],level:.62,ease:.8,hit:'st-battle'},
 sea:{tracks:['powder','iron','grapeshot','crosswake'],level:.62,ease:1.1,hit:'st-battle'},
 boss:{tracks:['broadside','leviathan'],level:.66,ease:1.1,hit:'st-battle'},
 fly:{tracks:['wing','farwater'],level:.66,ease:5,rest:[4,10]},
 chase:{tracks:['chase','washing'],level:.58,ease:.7},
 bench:{tracks:['bench','reeds'],level:.6,ease:5,rest:[4,10],soft:true},
 none:{tracks:[],level:0,ease:3}
}
export const tavern={evening:['alehouse','longtable','lastcup'],late:['lastcup']}
export const fierce=mood=>mood==='skirmish'||mood==='beast'||mood==='sea'||mood==='boss'
// A quiet mood may let the last quiet track finish. Everything else takes over.
export const takesOver=(from,to,playing)=>from!==to&&!(moods[from]?.soft&&moods[to]?.soft)&&!moods[to].tracks.includes(playing)

// ---- Voices --------------------------------------------------------------
export const troupe={
 bandit:['bandit-1','bandit-2','bandit-3','bandit-4'],captain:['captain-1','captain-2','captain-3'],
 magpie:['bandit-3','bandit-4'],
 young:['young-1','young-2','young-3'],folk:['folk-1','folk-2','folk-3','folk-4','folk-5','folk-6'],watch:['watch-fort','watch-north','watch-quay','watch-pine','watch-gate','watch-abbey']
}
const titles={magpie:'Thief',young:'',bandit:'Raider',captain:'Captain',folk:'',qc:'',watch:'Watch',bosun:'Bosun',topman:'Lookout',gunner:'Gunner',narrator:''}
// A street voice can be shared by several people. Its recording ID is no name.
export const title=who=>isAmbientVoice(who)?'':titles[who]??titles[who.replace(/-.*/,'')]??who
export const speakerOf=(kind,id=0)=>troupe[kind]?.[Math.abs(Math.floor(id)||0)%troupe[kind].length]||kind
// Seconds before the same thing is said again by anybody of that kind.
export const patience={
 idle:28,spot:6,attack:5,hurt:3.2,die:.6,flee:14,down:12,win:20,patrol:34,strike:6,greet:16,drawn:9,relief:14,rain:70,storm:60,night:80,fog:60,lost:60,burning:120,lights:120,talk:22,boat:60,
 spotted:4,nabbed:1,bear:5,robbed:5,gone:5,tag:6,dare:40,ready:1,meet:70,again:70,deal:18,hit:9,bad:45,fire:12,good:9,miss:14,left:5,right:5,deck:6,readyleft:7,readyright:7,land:150,enemy:40,shoal:30,sunk:3,fled:20,
 hail:30,brace:6,repair:10,mended:15,sail0:4,sail1:4,sail2:4,sail3:4,burst:9,blown:16,course:20,clear:90
}

// ---- Small machines ------------------------------------------------------
// Each recording comes round before one is repeated, never twice in a row.
export class Turns{
 constructor(random=Math.random){this.random=random;this.left={};this.last={}}
 next(key,n){
  if(n<2)return 0
  let bag=this.left[key]
  if(!bag?.length||bag.n!==n){bag=this.left[key]=[...Array(n).keys()];bag.n=n}
  let i=Math.floor(this.random()*bag.length)
  if(bag[i]===this.last[key])i=(i+1)%bag.length
  if(bag[i]===this.last[key]){bag=this.left[key]=[...Array(n).keys()].filter(k=>k!==this.last[key]);bag.n=n;i=Math.floor(this.random()*bag.length)}
  return this.last[key]=bag.splice(i,1)[0]
 }
}
// Who may speak. A more important speaker cuts in, others wait their turn
// for as long as their line makes sense.
export class Stage{
 constructor(seats=1){this.seats=seats;this.on=[];this.queue=[]}
 // Returns the speakers to stop, or null when the line is not to be said now.
 ask(item,now){
  const same=item.group&&this.on.find(q=>q.group===item.group)
  if(same){this.leave(same);this.on.push(item);return [same]}
  if(this.on.length<this.seats){this.on.push(item);return []}
  const least=this.on.reduce((a,b)=>b.rank<a.rank?b:a)
  if(item.rank>least.rank){this.leave(least);this.on.push(item);return [least]}
  if(item.wait){this.queue.push({item,until:now+item.wait});this.queue.sort((a,b)=>b.item.rank-a.item.rank);this.queue.length=Math.min(this.queue.length,3)}
  return null
 }
 leave(item){this.on=this.on.filter(q=>q!==item);this.queue=this.queue.filter(q=>q.item!==item)}
 next(now){
  this.queue=this.queue.filter(q=>q.until>now)
  if(this.queue.length&&this.on.length<this.seats){
   const {item}=this.queue.shift()
   this.on.push(item)
   return item
  }
 }
}
// Decoded sound is large. The least recently used goes first.
export class Lru{
 constructor(limit){this.limit=limit;this.map=new Map();this.size=0}
 get(k){
  const e=this.map.get(k)
  if(e){this.map.delete(k);this.map.set(k,e)}
  return e?.value
 }
 put(k,value,size=0){
  this.drop(k);this.map.set(k,{value,size});this.size+=size
  for(const [old,e] of this.map){
   if(this.size<=this.limit||old===k)break
   if(e.size)this.drop(old)
  }
 }
 drop(k){const e=this.map.get(k);if(e){this.size-=e.size;this.map.delete(k)}}
}
// Splits a long line into captions that follow the speech.
export function captions(text,seconds,most=96){
 const bits=text.match(/^[.!?…\s]*(?:[^.!?…]|\.(?=[\da-z,;]))+[.!?…]*[”’"]*\s*|(?:[^.!?…]|\.(?=[\da-z,;]))+[.!?…]*[”’"]*\s*/g)||[text],rows=['']
 for(const bit of bits)if(rows.at(-1)&&(rows.at(-1)+bit).trim().length>most)rows.push(bit);else rows[rows.length-1]+=bit
 let at=0
 return rows.map(row=>{
  const start=at/text.length*seconds
  at+=row.length
  return {at:start,text:row.trim()}
 })
}
// How much of a sound the open lake gives back. Under the trees and across a
// table it is nothing at all. What carries for miles has more to say.
export const openAir=(d,r)=>Math.min(1,Math.max(0,(d-14)/110)+(r>=300?.35:0))
// Loudness and brightness of something d metres away that carries r metres.
export function fade(d,r){
 const x=Math.min(1,Math.max(0,(r-d)/r))
 return {gain:x*x/(1+3*d/r),tone:Math.max(700,19000*Math.exp(-2.1*d/r))}
}

// The recorded beds have 100 ms of matching sound either side of the
// splice. After mp3 decoding pick a quiet join in that margin without
// changing the period or copying a second buffer.
export function loopEdges(b,[a,z]){
 const hz=b.sampleRate,x=Math.round(a*hz),end=Math.round(z*hz)
 const margin=Math.min(Math.floor(.005*hz),x-1,b.length-end-1)
 if(margin<1)return [a,z]
 const data=Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i))
 let offset=0,best=Infinity
 for(let i=-margin;i<=margin;i++){
  let error=0
  for(const q of data){
   const first=q[x+i],last=q[end+i-1]
   error=Math.max(error,Math.abs(first-last)+.5*Math.abs(first-q[end+i])+.5*Math.abs(last-q[x+i-1]))
  }
  if(error<best){best=error;offset=i}
 }
 return [(x+offset)/hz,(end+offset)/hz]
}
