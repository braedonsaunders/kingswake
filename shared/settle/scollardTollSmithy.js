// Scollard Corduroy Toll-Gate & Mail Smithy ("Barrière et Forge de Scollard")
// Highway 64 South-Mid stretch at (-31858, 9632), road centerline running
// east-west at local z = -15.5 m (edges -18.0 m to -13.0 m):
// live runaway counterweight toll-bar physical comedy (3-act cycle that visitors
// can make worse by heaving an extra granite rock onto Armel's ballast box),
// interactive Highway 64 toll decisions & ditch mud-trap, unpredictable forge
// bellows outcomes, non-gold/non-food ironwork & keepsake rewards, emblem-only
// signage (zero text boards), arched smithy vents + louvered shuttered bay &
// split Dutch door, and 3 punchy Québec-French voiced residents.

export const SCOLLARD_ID='scollard-toll-smithy'
export const SCOLLARD_X=-31858
export const SCOLLARD_Z=9632

const {sin,cos,abs,max,min,floor}=Math

// Deterministic state for the Highway 64 counterweight toll-bar, forge bellows,
// and glowing sleigh-runner forge flare across client and server.
export function scollardTollState(time=0,gateOpen=0,forgeBoost=0){
 const t=Number.isFinite(time)?time:0
 const g=max(0,min(1,gateOpen||0))
 const f=max(0,min(1,forgeBoost||0))
 const barAngle=g*.84+sin(t*1.15)*.012*(1-g*.6)
 const bellowsRate=1.35+f*1.45
 const bellows=.5+.5*sin(t*bellowsRate)
 const forgeHeat=min(1,.58+bellows*.24+f*.32)
 return {barAngle,bellows,forgeHeat,gateOpen:g,forgeBoost:f}
}

// Live continuous physical comedy running in the Scollard yard whether or not
// anybody speaks! Armel's notched cedar peg slips on a 3-act 42-second loop:
//   Act 0 (0..14s)  "The Slip": ballast box drops, red-and-cream bar catapults
//                   skyward launching Armel's red tin grease-pail into an arc,
//                   then slams down ringing the brass bell & swinging the lantern.
//   Act 1 (14..28s) "The Twist - Stuck Halfway": bar jams at ~26 deg rattling
//                   like a springboard while the pail bangs sideways, then snaps
//                   shut with a double shudder.
//   Act 2 (28..42s) "The Double Seesaw": heavy rebound launches the bar twice in
//                   a row and tosses Armel's spare boot & pail sky-high!
// When a visitor heaves extra granite rocks onto the ballast box (chaosLevel 1..3),
// the loop runs faster, bounces higher, and throws pail, boot & bell into overdrive.
export function scollardYardGagState(time=0,chaosLevel=0){
 const t=Number.isFinite(time)?time:0
 const chaos=max(0,min(3,Number.isFinite(chaosLevel)?chaosLevel:0))
 const speed=1+chaos*.58
 const u=t*speed
 const actLen=14
 const cycle=((u%(actLen*3))+(actLen*3))%(actLen*3)
 const act=floor(cycle/actLen) // 0, 1, or 2
 const p=(cycle%actLen)/actLen // 0..1 within act
 const amp=1+chaos*.28

 let barKick=0
 let pailHeight=0
 let pailSpin=0
 let bootHop=0
 let lanternSwing=sin(u*1.4)*.05
 let bellJangle=0
 let slamDust=0

 if(act===0){
  // Act 0: quiet rattle -> peg slips -> bar catapults up -> pail arcs -> hard slam!
  if(p<.18){
   barKick=sin(p*55)*.022*amp
  }else if(p<.42){
   const k=(p-.18)/.24
   barKick=sin(k*Math.PI)*.62*amp
   pailHeight=sin(k*Math.PI)*1.25*amp
   pailSpin=k*Math.PI*2.4
   lanternSwing=sin(k*Math.PI*2.5)*.42*amp
  }else if(p<.54){
   const k=(p-.42)/.12
   barKick=abs(sin(k*Math.PI*2))*.12*amp*(1-k)
   slamDust=sin(k*Math.PI)
   bellJangle=sin(k*42)*.48*amp*(1-k)
   lanternSwing=sin(k*Math.PI*3)*.58*amp*(1-k*.5)
  }else{
   const k=(p-.54)/.46
   lanternSwing=sin(k*Math.PI*4)*.24*amp*(1-k)
  }
 }else if(act===1){
  // Act 1 (the twist!): bar shoots halfway up and JAMS rattling violently before snapping down!
  if(p<.14){
   const k=p/.14
   barKick=k*.44*amp
   pailHeight=sin(k*Math.PI)*.55*amp
  }else if(p<.56){
   const k=(p-.14)/.42
   barKick=(.44+sin(k*54)*.055)*amp
   pailHeight=.14+abs(sin(k*32))*.22*amp
   pailSpin=sin(k*38)*.85*amp
   bellJangle=sin(k*48)*.28*amp
   lanternSwing=sin(k*22)*.36*amp
  }else if(p<.68){
   const k=(p-.56)/.12
   barKick=(1-k)*.44*amp+abs(sin(k*Math.PI*2))*.10
   slamDust=k>.5?sin((k-.5)*2*Math.PI):0
   bellJangle=sin(k*52)*.55*amp
   lanternSwing=sin(k*Math.PI*3.5)*.64*amp
  }else{
   const k=(p-.68)/.32
   lanternSwing=sin(k*Math.PI*3)*.28*amp*(1-k)
  }
 }else{
  // Act 2: double seesaw rebound launching both the red tin pail AND Armel's spare boot!
  if(p<.30){
   const k=p/.30
   barKick=sin(k*Math.PI)*.76*amp
   pailHeight=sin(k*Math.PI)*1.55*amp
   pailSpin=k*Math.PI*3.6
   bootHop=sin(k*Math.PI)*1.15*amp
   lanternSwing=sin(k*Math.PI*2.5)*.52*amp
  }else if(p<.54){
   const k=(p-.30)/.24
   barKick=sin(k*Math.PI)*.46*amp
   pailHeight=sin(k*Math.PI)*.85*amp
   pailSpin=k*Math.PI*2.2
   bootHop=sin(k*Math.PI)*.68*amp
   slamDust=k<.25?sin(k*4*Math.PI):0
   bellJangle=sin(k*44)*.45*amp
   lanternSwing=sin(k*Math.PI*3)*.66*amp
  }else if(p<.68){
   const k=(p-.54)/.14
   barKick=abs(sin(k*Math.PI*2))*.09*(1-k)
   slamDust=sin(k*Math.PI)
   bellJangle=sin(k*46)*.38*(1-k)
   lanternSwing=sin(k*Math.PI*2.5)*.40*(1-k*.5)
  }else{
   const k=(p-.68)/.32
   lanternSwing=sin(k*Math.PI*2.5)*.20*(1-k)
  }
 }

 return {
  act,
  phase:p,
  chaos,
  barKick:min(.92,max(0,barKick)),
  pailHeight:max(0,pailHeight),
  pailSpin,
  bootHop:max(0,bootHop),
  lanternSwing,
  bellJangle,
  slamDust:max(0,min(1,slamDust))
 }
}

// Escalating Québécois reaction when a visitor piles extra rocks onto Armel's counterweight box!
export function scollardCounterweightSabotage(level=1){
 const lv=max(1,min(3,Number.isFinite(level)?floor(level):1))
 if(lv===1){
  return {
   level:1,
   sound:'wood',
   flag:'scollard-sabotaged-gate',
   line:'BANG! Tu cales une grosse roche dans la boîte à Armel. La perche décolle d’un coup sec pis son seau rouge part dans les airs! Armel crie: “Heille! Qui c’est qui a touché à mon contrepoids?”'
  }
 }
 if(lv===2){
  return {
   level:2,
   sound:'bell',
   flag:'scollard-sabotaged-gate',
   line:'Une deuxième pierre! La barrière se met à faire la balançoire en fou, la cloche sonne toute seule pis Célina sort la tête: “Armel! Ta maudite boîte va finir par satelliser mes poules!”'
  }
 }
 return {
  level:3,
  sound:'bell',
  flag:'scollard-sabotaged-gate',
  line:'Trois roches dans le bac! La perche claque comme un tapette à souris géante pis la botte de rechange à Armel vole jusque dans le gravier. Gaston rit plié en deux devant sa forge: “Lâche pas, tu vas nous faire un moulin à vent!”'
 }
}

// Unpredictable 5-outcome forge bellows interaction: ends differently every pull!
export function scollardForgeOutcome(count=1,ctx={}){
 const n=max(1,Number.isFinite(count)?floor(count):1)
 const idx=(n-1)%5
 if(idx===0){
  return {
   kind:'clean-temper',
   sound:'clang',
   rewardKeep:null,
   rewardGoods:null,
   flag:'scollard-pumped-forge',
   line:ctx.isEvening
    ?'Tu pompes juste assez. Le feu rugit orange dans la brunante, Gaston frappe trois coups secs: “Ça sonne juste, tabarouette!”'
    :'Le feu monte rouge cerise. Gaston frappe le patin trois coups secs sur l’enclume: “Ça sonne juste, tabarouette! Bon fer.”'
  }
 }
 if(idx===1){
  return {
   kind:'cinder-volcano',
   sound:'fire',
   rewardKeep:null,
   rewardGoods:!ctx.gotSmokePot?{smokepot:1}:null,
   flag:'scollard-pumped-forge',
   line:!ctx.gotSmokePot
    ?'WHOOSH! Trop de vent: une gerbe d’étincelles sort sur la cour pis roussit les sourcils à Gaston! “Oupelaye! Prends ce pot de boucane pis va donc souffler dehors!”'
    :'WHOOSH! Un autre volcan de cendre vole devant la forge! Gaston se frotte le front en riant: “Tu veux-tu brûler la route 64 au complet?”'
  }
 }
 if(idx===2){
  return {
   kind:'steam-cloud',
   sound:'splash',
   rewardKeep:null,
   rewardGoods:null,
   flag:'scollard-pumped-forge',
   line:'PSSSSSH! Gaston plonge le fer blanc dans le bac: un mur de vapeur avale toute la cour. Célina crie de sa fenêtre: “Gaston! Je vois plus rien pantoute!”'
  }
 }
 if(idx===3){
  const firstNail=!ctx.hasCorkscrewNail
  return {
   kind:'corkscrew-pigtail',
   sound:'clang',
   rewardKeep:firstNail?'scollard-corkscrew-nail':null,
   rewardGoods:firstNail?{spikes:1}:null,
   flag:'scollard-pumped-forge',
   line:firstNail
    ?'Le fer trop chaud tord en vrai tire-bouchon! Gaston éclate de rire pis te le lance aux pinces: “Ben voyons donc! Garde ce clou croche-là pis une poignée de crampons, ça porte chance.”'
    :'Encore un beau tire-bouchon en fer rouge! Gaston secoue la tête en riant: “À cette vitesse-là on ouvre une boutique de tire-bouchons.”'
  }
 }
 return {
  kind:'cowbell-ping',
  sound:'bell',
  rewardKeep:null,
  rewardGoods:null,
  flag:'scollard-pumped-forge',
  line:'TING! Un éclat de fer vole par-dessus la route pis sonne la cloche à vache dans le fossé à Armel! Célina bondit à sa baie: “Halte-là!” Gaston lui crie: “Recouche-toi, c’est juste une étincelle!”'
 }
}

// Deterministic Highway 64 corduroy toll-gate decision & comedy resolver.
// Short, spoken Québec French - zero history lectures, non-gold/non-food rewards!
export function scollardTollDecision(mode='pay',ctx={}){
 const m=String(mode||'pay').toLowerCase()
 const vKind=ctx.vehicleKind||null
 const speed=Math.abs(Number.isFinite(ctx.speed)?ctx.speed:0)
 const crossings=Number.isFinite(ctx.crossings)?ctx.crossings:0
 const isMotor=m==='motor'||vKind==='car'
 const isHorse=m==='horse'||m==='gallop'||vKind==='horse'||vKind==='buggy'||vKind==='carriage'
 const isGallop=m==='gallop'||(isHorse&&speed>=8)
 const hasFriend=!!ctx.hasFriend||m==='friend'
 const gold=Number.isFinite(ctx.gold)?ctx.gold:0
 const hasPass=!!(ctx.hasMailShoe||ctx.isKnown||ctx.isRegular||ctx.hasCopperPass)

 // 1. Sneaking around the north ditch: muddy boots + cowbell + bespoke Ditch Boot keepsake & alarm-line!
 if(m==='walk-around'||m==='duck-around'||m==='bypass'){
  const firstTime=!ctx.alreadyCaughtInDitch
  return {
   kind:'walk-around',
   cost:0,
   paid:0,
   rewardGold:0,
   rewardKeep:firstTime?'scollard-mud-boot':null,
   rewardGoods:firstTime?{tripbell:1}:null,
   barOpens:false,
   muddyBoots:true,
   sound:'bell',
   flag:'scollard-ditch-caught',
   line:firstTime
    ?'SPLORCH! Calé aux chevilles dans le fossé à Armel pis la cloche sonne en fou! Tu ressors une vieille botte pleine de glaise pis un fil d’alarme. Célina rit à sa vitre: “Garde-la, mon fin renard!”'
    :'SPLORCH! Encore pris dans le fossé nord, pis la cloche repart! Célina se marre: “Pas deux bottes gratis, mon malin! Va sécher tes bas chez Gaston.”'
  }
 }

 // 2. Refusing to pay / bluffing as Parish Doctor or Royal Mail!
 if(m==='refuse'||m==='bluff'||m==='dodge'){
  if(hasPass){
   return {
    kind:'royal-mail-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    rewardKeep:null,
    rewardGoods:null,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'Célina voit ton fer estampillé pis lève la perche d’un coup: “Fallait le dire tout suite, courrier! Passe franc.”'
   }
  }
  return {
   kind:'bluff-caught',
   cost:0,
   paid:0,
   rewardGold:0,
   rewardKeep:null,
   rewardGoods:null,
   barOpens:false,
   muddyBoots:false,
   sound:'bell',
   flag:'scollard-bluff-caught',
   line:'Célina claque la cheville pis sonne sa grosse cloche: “Docteur de la paroisse? Ben voyons donc! Tu sens la boucane de camp, pas le camphre. Paye ou souffle chez Gaston!”'
  }
 }

 // 3. Tenth crossing: Célina's Stamped Copper Toll-Pass keepsake (permanent free crossing!)
 if(crossings>=10&&!ctx.isRegular){
  return {
   kind:'tenth-regular',
   cost:0,
   paid:0,
   rewardGold:0,
   rewardKeep:'scollard-copper-pass',
   rewardGoods:null,
   barOpens:true,
   muddyBoots:false,
   sound:'bell',
   flag:'scollard-regular-pass',
   line:'Célina ferme son grand livre en riant: “Dix fois sur mes billes! Tiens, prends ma passe en cuivre: astheure tu passes gratis, même en moteur.”'
  }
 }

 // 4. Galloping on horseback: 2-crown speeding fine!
 if(isGallop){
  if(hasPass){
   return {
    kind:'horse-gallop-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    rewardKeep:null,
    rewardGoods:null,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'Célina agite son tablier: “Holà, courrier pressé! Passe franc, mais serre les rênes sur mes billes mouillées!”'
   }
  }
  const fee=2
  if(gold<fee){
   return {
    kind:'horse-gallop-short',
    cost:fee,
    paid:0,
    rewardGold:0,
    rewardKeep:null,
    rewardGoods:null,
    barOpens:false,
    muddyBoots:false,
    sound:'bell',
    flag:null,
    line:'“Au galop sur mon bois rond sans deux couronnes d’amende? Arrête ta bête tout suite, la perche reste barrée!”'
   }
  }
  return {
   kind:'horse-gallop',
   cost:fee,
   paid:fee,
   rewardGold:0,
   rewardKeep:null,
   rewardGoods:null,
   barOpens:true,
   muddyBoots:false,
   sound:'bell',
   flag:'scollard-raised-toll-bar',
   line:'“Holà, le cavalier fou! Deux couronnes d’amende pour le vacarme, pis au pas avant le ponceau!”'
  }
 }

 // 5. Motor-car (3 crowns solo, 2 crowns with a friend to push!)
 if(isMotor){
  if(hasPass){
   return {
    kind:'motor-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    rewardKeep:null,
    rewardGoods:null,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'“Un moteur qui tousse! T’as ta passe, faque je lève gratis. Pas de klaxon devant mes poules!”'
   }
  }
  const fee=hasFriend?2:3
  if(gold<fee){
   return {
    kind:'motor-short',
    cost:fee,
    paid:0,
    rewardGold:0,
    rewardKeep:null,
    rewardGoods:null,
    barOpens:false,
    muddyBoots:false,
    sound:'bell',
    flag:null,
    line:`“Un moteur pis même pas ${fee} couronnes? Coupe ça! Ici les chevaux passent avant les tuyaux qui fument.”`
   }
  }
  return {
   kind:hasFriend?'motor-friend':'motor',
   cost:fee,
   paid:fee,
   rewardGold:0,
   rewardKeep:null,
   rewardGoods:null,
   barOpens:true,
   muddyBoots:false,
   sound:'coin',
   flag:'scollard-raised-toll-bar',
   line:hasFriend
    ?'“Deux dans un moteur! Je baisse à deux couronnes, au moins t’as un ami pour pousser. Pas de klaxon!”'
    :'“Un moteur sur mon bois rond? Trois couronnes d’avance, pis roule moins vite que mon chien!”'
  }
 }

 // 6. Horse, buggy, or carriage at a walk (1 crown, friend rides free!)
 if(isHorse){
  if(hasPass){
   return {
    kind:'horse-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    rewardKeep:null,
    rewardGoods:null,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'Célina tire la corde: “Compte de la maison! Passe franc avec ta bête.”'
   }
  }
  const fee=1
  if(gold<fee){
   return {
    kind:'horse-short',
    cost:fee,
    paid:0,
    rewardGold:0,
    rewardKeep:null,
    rewardGoods:null,
    barOpens:false,
    muddyBoots:false,
    sound:'wood',
    flag:null,
    line:'“Pas un sou pour le cheval? La perche reste couchée! Va souffler chez Gaston ou laisse ton chapeau.”'
   }
  }
  return {
   kind:hasFriend?'horse-friend':'horse',
   cost:fee,
   paid:fee,
   rewardGold:0,
   rewardKeep:null,
   rewardGoods:null,
   barOpens:true,
   muddyBoots:false,
   sound:'coin',
   flag:'scollard-raised-toll-bar',
   line:hasFriend
    ?'“Un sou pour le cheval, rien pour ton ami. Laisse-le juste pas tenir les rênes sur mes billes!”'
    :'“Un sou pour le cheval, merci! Pis ton fer d’avant-gauche cliquette, arrête chez Gaston.”'
  }
 }

 // 7. On foot (solo or with a friend: always free!)
 return {
  kind:hasFriend?'foot-friend':'foot',
  cost:0,
  paid:0,
  rewardGold:0,
  rewardKeep:null,
  rewardGoods:null,
  barOpens:true,
  muddyBoots:false,
  sound:'bell',
  flag:'scollard-raised-toll-bar',
  line:hasFriend
   ?'“À pied à deux? Passez donc gratis! Chuchotez près du fossé, Armel dort quasiment sur ses billes.”'
   :'“À pied? Passe gratis, mon ami! Deux bottes n’usent pas mon bois rond. Fais juste attention au seau qui vole!”'
 }
}

export const scollardTollSmithy={
 id:SCOLLARD_ID,size:'cluster',kind:'Corduroy toll-gate & Royal Mail smithy',on:'road',
 name:'Scollard Toll-Smithy',x:SCOLLARD_X,z:SCOLLARD_Z,yaw:0,r:44,view:420,
 text:'A runaway counterweight toll-bar bouncing over Highway 64 corduroy logs, an open-fronted brick smithy with a soot-black chimney and hanging iron horseshoe, a shuttered bay-window toll-house with a split Dutch door, and a mud-caked boot stuck upright in the north bypass ditch.',
 sight:[
  [-2,-15,16],[-7,1,13],[7,-1,12],[10,12,12],[-4,-7,12],[0,4,13]
 ],
 buildings:[
  {id:'mail-smithy',type:'smithy',custom:'scollard-mail-smithy',x:-7.5,z:1.5,a:0,name:'Forge de la Malle',paint:0x583c34,seed:461,open:true},
  {id:'toll-house',type:'house',custom:'scollard-toll-house',x:7.5,z:-0.5,a:-0.22,name:'Barrière de Scollard',paint:0x6e3a32,seed:462,open:true},
  {id:'cutter-shed',type:'barn',custom:'scollard-cutter-shed',x:10.5,z:12.5,a:-1.38,name:'Remise des Traîneaux',paint:0x655a4c,seed:463},
  {id:'privy',type:'privy',x:-17.5,z:13.0,a:1.57,name:'Toll-Gate Privy',paint:0x524c44,seed:464}
 ],
 props:[
  {id:'corduroy-toll-gate',type:'sawhorse',custom:'scollard-toll-gate',x:0,z:0,a:0,fixed:true},
  {id:'yard-cart',type:'cart',x:-14.5,z:-4.8,a:.38},
  {id:'yard-woodpile',type:'woodpile',x:-15.2,z:5.4,a:1.42},
  {id:'yard-grindstone',type:'grindstone',x:-1.6,z:1.2,a:-.45},
  {id:'toll-bench',type:'bench',x:5.2,z:-5.2,a:-.22},
  {id:'gate-lantern',type:'lantern',x:1.4,z:-11.4,a:0},
  {id:'smithy-lantern',type:'lantern',x:-2.4,z:-4.6,a:0}
 ],
 paths:[
  [-2.0,-14.8,-2.0,-6.2,3.4],
  [-2.0,-6.2,-7.5,-2.5,3.0],
  [-2.0,-6.2,6.8,-4.2,2.6],
  [-2.0,-6.2,7.2,10.2,2.6],
  [9.2,-14.8,7.2,-4.2,2.4]
 ],
 beasts:[
  {kind:'horse',x:1.8,z:10.4,n:1,a:-.65},
  {kind:'dog',x:4.4,z:-3.6,n:1},
  {kind:'hen',x:15.2,z:5.2,n:3}
 ],
 doings:[
  {id:'raise-toll-bar',do:'toll',mode:'pay',x:-2.0,z:-12.4,reach:6.0,sound:'bell',shared:true,flag:'scollard-raised-toll-bar',
   label:'Settle the Highway 64 toll and raise the striped bar',
   lines:[
    'Célina pulls the hemp rope. The rock box drops with a thump and the striped bar climbs clear of Highway 64. Gate lifts {all}.'
   ],
   evening:'The brass signal lantern swings up in a bright amber arc over the evening road.',
   rain:'Rain splatters off the painted tamarack pole onto the wet corduroy logs.'},
  {id:'sabotage-counterweight',do:'scollard-gag',x:-2.0,z:-10.3,reach:4.0,sound:'wood',shared:true,flag:'scollard-sabotaged-gate',
   label:'Heave an extra granite rock onto Armel’s counterweight box',
   lines:[
    'BANG! Your rock hits the ballast box, the toll-bar catapults skyward, and Armel’s red tin pail goes flying! Armel yells: “Heille! Touche pas à ma boîte!”'
   ]},
  {id:'bluff-toll-gate',do:'toll',mode:'bluff',x:4.4,z:-5.8,reach:5.0,sound:'bell',shared:true,flag:'scollard-bluff-caught',
   label:'Bluff past without paying as Parish Doctor or Royal Mail',
   lines:[
    'Célina drops the latch-pin and rings her brass bell: “Docteur de la paroisse? Ben voyons donc! Paye ou souffle chez Gaston!”'
   ]},
  {id:'duck-around-gate',do:'toll',mode:'walk-around',x:-2.0,z:-20.6,reach:4.2,sound:'bell',shared:true,flag:'scollard-ditch-caught',
   label:'Sneak around the north end through Armel’s muddy ditch',
   lines:[
    'SPLORCH! Ankle-deep in clay while Armel’s hidden cowbell clangs and Célina laughs: “Attrapé, le fin renard!”'
   ]},
  {id:'pump-mail-forge',do:'scollard-forge',x:-7.5,z:1.2,reach:3.6,sound:'clang',shared:true,flag:'scollard-pumped-forge',
   label:'Pump Gaston’s great leather bellows and see what the forge does',
   lines:[
    'The coal bed roars bright orange and Gaston rings three fast blows on the anvil: “Ça sonne juste, tabarouette!”'
   ],
   evening:'A copper blast shoots out the open smithy mouth, lighting every puddle in the yard.'},
  {id:'take-mail-shoe',do:'take',x:-10.2,z:-3.2,reach:3.4,keep:'scollard-mail-horseshoe',flag:'scollard-took-shoe',
   label:'Pocket a stamped Royal Mail horseshoe off Gaston’s rack',
   lines:[
    'You lift a frost-calked iron shoe stamped SCOLLARD R.M. Gaston winks: “Montre ça à Célina, pis tu passes gratis!”'
   ],
   again:['Only plain freight-shoes hang left on Gaston’s rack.']}
 ],
 finds:[
  {id:'smithy-oil-can',x:-5.4,z:-2.2,y:.9,label:'Check the brass oiler on Gaston’s bench',text:'A bottle of tempering oil, a garnet wheelstone, and forged frost caltrops.',give:{oil:1,wheelstone:1,spikes:1}},
  {id:'toll-satchel',x:6.2,z:-2.8,y:.8,label:'Inspect the waxed pouch by the Dutch door',text:'A bottle of ledger ink, tanned leather, and one of Armel’s spare alarm-lines.',give:{ink:1,leather:1,tripbell:1}},
  {id:'cutter-toolbox',x:7.8,z:11.6,y:.8,label:'Open the iron-bound tool chest in the shed',text:'A steel billet, two seasoned oak pins, and a jar of hub grease.',give:{bar:1,peg:2,grease:1}}
 ],
 people:[
  {id:'gaston',name:'Gaston Deschamps',sex:'m',age:54,craft:'Royal Mail blacksmith',
   looks:'scorched leather forge apron, rolled wool sleeves, iron tongs at his hip, soot-rimmed grin',temper:'hearty',
   day:[[6,'mail-smithy','hammers hot iron sleigh-runners at the smithy anvil'],[10,[-4.6,-5.8],'hammers loose wagon-tire bolts in the cinder yard'],[14,[-7.8,1.8],'hammers glowing frost calks beside the coal forge'],[19,'mail-smithy','banks the glowing mail-smithy coals for dusk']],
   home:'mail-smithy',
   trade:{sells:{bar:4,wedge:3,peg:2,tools:6,grease:2},buys:{ore:5,wood:4,charcoal:4}},
   lines:{
    hello:[
     'Oupelaye, tasse-toi un peu! Le patin sort du feu, pis y chante encore.',
     'Envoie une volée au soufflet, astheure! Mais pas trop fort, tu vas brûler mes sourcils.',
     'Prends un fer estampillé sur le rack dehors. Montre ça à Célina pis regarde-la virer.'
    ],
    again:[
     'T’as-tu entendu la barrière claquer? Le contrepoids à Armel vient encore de rater sa coche!',
     'Du fer chaud, du cèdre mouillé, pis Célina qui crie après le monde. Belle journée!'
    ],
    evening:['Je garde le feu haut jusqu’à neuf heures. Ça chauffe les bottes pis ça éclaire la route.'],
    rain:['La pluie remplit mon bac gratis. Recule juste quand je trempe, sinon tu prends un bain!'],
    winter:['L’hiver, tout le monde veut ses patins avant midi. Lâche pas le soufflet!'],
    known:['T’as le coup de marteau dans le bras, toi! Bon fer, c’est pas mêlant.'],
    trouble:['Heille, lâche mes pinces! Les têtes chaudes dans une forge, ça finit mal.'],
    about:[
     'Célina entend une roue qui grince à un demi-mille. Essaie même pas de la crosser.',
     'Armel jure que son contrepoids est droit. Faque pourquoi le seau vole dans les airs?'
    ]
   }},
  {id:'celina',name:'Célina Robillard',sex:'f',age:48,craft:'corduroy toll-keeper & postmistress',
   looks:'navy serge coat, brass gate-whistle on a cord, waxed toll-satchel, ink-stained fingers',temper:'brisk',
   day:[[6,'toll-house','squares the morning Highway 64 toll ledger'],[10,[-0.4,-11.2],'tallies Highway 64 corduroy toll chits'],[14,[6.2,-4.6],'tallies Royal Mail pouch seals beside the bay window'],[19,'toll-house','inks the evening toll receipts by lamp']],
   lines:{
    hello:[
     'Halte-là! À pied gratis, cheval un sou, moteur trois couronnes. Pas de klaxon devant mes poules!',
     'T’as-tu envie de contourner par le fossé nord? Vas-y donc, Armel a caché une surprise dedans.',
     'Si la barrière te claque presque sur le nez, c’est pas moi, c’est la maudite boîte à Armel!'
    ],
    again:[
     'Un moteur qui tousse pis deux bogheis avant midi. Mes poules pondent déjà tout croche.',
     'Ton cheval cliquette du pied gauche, mon ami. Passe voir Gaston avant de perdre un fer.'
    ],
    evening:['Le fanal est allumé au bout de la perche. Rentre pas dedans comme le facteur mardi!'],
    rain:['C’est glissant sur le cèdre mouillé, astheure. Roule au pas, pas en fou!'],
    winter:['En hiver je laisse la perche en l’air. Viens donc te chauffer les mains au poêle!'],
    known:['Passe franc, mon ami! Quiconque aide Gaston a son droit de passage ici.'],
    trouble:['Bas les pattes devant ma caisse, toi! Touche aux sacs du Roi pis t’es faite!'],
    about:[
     'Gaston forge ben, mais quand son bac déborde, ma vitre est pleine de boucane!',
     'Armel dort quasiment collé sur ses billes de cèdre. Touche pas à son fil de fer.'
    ]
   }},
  {id:'armel',name:'Armel Savard',sex:'m',age:39,craft:'corduroy road-mender & wheelwright',
   looks:'mud-spattered logger boots, grey wool vest, broadaxe in hand, cedar shavings on his cap',temper:'dry',
   day:[[6,[4.2,-11.4],'chops fresh split-cedar corduroy poles beside the road'],[10,[-8.6,-10.8],'hammers oak spikes into loose corduroy road planks'],[14,[6.6,9.2],'checks the iron-shod mail-cutter runners in the shed'],[19,[2.4,-7.2],'checks the roadside culvert lanterns at dusk']],
   lines:{
    hello:[
     'Touche pas à ma boîte à roches! Une pierre de plus pis la perche décolle comme un canon.',
     'Attention sur le bois rond mouillé, hein. J’viens juste de renfoncer les chevilles.',
     'Va pas traîner dans le fossé nord si tu tiens à tes deux bottes. C’est tout ce que je dis.'
    ],
    again:[
     'La perche a encore rebondi? Maudit cèdre mouillé, la coche glisse tout le temps astheure!',
     'Cendre de forge entre les billes, c’est ça le secret. Y’a rien qui tient mieux.'
    ],
    evening:['Je vérifie les chevilles au fanal avant la noirceur. Pas question qu’un fer lève.'],
    rain:['La pluie serre mes billes ben comme faut. Mais le fossé nord, lui, y avale des bottes!'],
    winter:['Mon cèdre est empilé au sec sous la remise. Paré pour la fonte d’avril!'],
    known:['Solide, ce patin-là! Le traîneau va filer droit sur la glace.'],
    trouble:['Heille, recule de mes piles de cèdre! J’ai pas dressé ça pour rien.'],
    about:[
     'Gaston m’a encore échappé une étincelle sur ma cloche à vache. Célina a sauté de sa chaise!',
     'Célina rate rien derrière sa baie vitrée. Même les corneilles paient quasiment un sou.'
    ]
   }}
 ],
 jobs:[
  {id:'scollard-toll-smithy.runner-shoe',giver:'gaston',title:'Steel Runner for the Royal Mail Cutter',kind:'build',
   offer:'Le patin de tribord du traîneau a fendu sur une bille gelée. Apporte-moi une barre d’acier pis aide-moi à le tremper à l’huile dehors. Je te paie en acier au nickel, une pierre à aiguiser, des crampons pis deux fils d’alarme à Armel.',
   ask:'Help Gaston re-shoe the Royal Mail winter cutter runner',
   steps:[
    {do:'bring',good:'bar',n:1,to:'scollard-toll-smithy.gaston',
     text:'Gaston fait sonner la barre sur l’enclume: “Bon fer! Rejoins-moi au chevalet avec l’huile à trempe.”',
     log:'Brought a steel billet to Gaston Deschamps at Scollard.'},
    {do:'mend',good:{oil:1},at:'scollard-toll-smithy',x:-4.2,z:-6.6,label:'Temper and rivet the steel runner on Gaston’s trestle',
     text:'L’huile grésille sur l’acier rouge cerise pendant que Gaston rive quatre clous à ras. Un nuage blanc file sur la cour.',
     log:'Tempered and riveted the starboard steel runner at Scollard.'}
   ],
   reward:{nsteel:1,wheelstone:1,spikes:2,tripbell:2},after:'Un patin tranchant paré pour l’hiver. Pis touche pas aux fils d’alarme dans ta poche!'}
 ]
}
