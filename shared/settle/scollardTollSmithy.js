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

const {sin,abs,max,min,floor}=Math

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
//                   skyward launching Armel's red copper grease-pail into an arc,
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
  // Act 2: double seesaw rebound launching both the red copper pail AND Armel's spare boot!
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
 const isWagon=m==='wagon'||vKind==='wagon'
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

 // 5. Heavy wagon (3 crowns solo, 2 crowns with a friend to push!)
 if(isWagon){
  if(hasPass){
   return {
    kind:'wagon-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    rewardKeep:null,
    rewardGoods:null,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'“Un chariot qui grince! T’as ta passe, faque je lève gratis. Pas de corne devant mes poules!”'
   }
  }
  const fee=hasFriend?2:3
  if(gold<fee){
   return {
    kind:'wagon-short',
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
   kind:hasFriend?'wagon-friend':'wagon',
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
    ?'“Deux dans un moteur! Je baisse à deux couronnes, au moins t’as un ami pour pousser. Pas de corne!”'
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
