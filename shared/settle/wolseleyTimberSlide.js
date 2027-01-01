// Wolseley Timber-Slide Landing ("Glissoire à Billes de Wolseley")
// Navigable West Arm shoreline at (-34040, 40), 1.36 km north of West Arm Ferry:
// 46 m wet timber-crib log chute plunging down a 13.5 m Shield-granite bluff into
// a chained floating white-pine boom pond, live 3-act runaway pine-tar kettle
// comedy (cedar lid blows skyward, jib-ladle tips launching Télesphore's yellow
// sou'wester hat, double boil-over) that visitors can make worse by jamming pine
// knots under the cauldron, unpredictable 5-outcome sluice pulls & 3-outcome tar
// stirs, non-gold/non-food craft & keepsake rewards, emblem-only announcements
// (zero signboards!), distinct Saltbox Catslide Shanty vs Bell-Cast Gambrel Bay
// Tally House, and 3 punchy spoken Québec-French voices.

export const SLIDE_ID='wolseley-timber-slide'

const {sin,max,min,floor}=Math

// Deterministic state for the 3 staggered white-pine sawlogs rushing down the
// 46 m wet timber-crib chute, launching off the apron lip into the West Arm
// splash pond, plus optional sluice-rush boost (0..1) when the player trips the gate.
export function wolseleySlideState(time=0,rush=0){
 const t=Number.isFinite(time)?time:0
 const r=max(0,min(1,rush||0))
 const cycle=11.0-r*4.2
 const logs=[]
 let splashPeak=0
 for(let i=0;i<3;i++){
  const phase=((t/cycle)+i/3)%1
  let stage='wait',u=0,splash=0
  if(phase<.46){
   stage='chute'
   const p=phase/.46
   u=p*p*.65+p*.35
  }else if(phase<.55){
   stage='leap'
   u=(phase-.46)/.09
  }else if(phase<.82){
   stage='pond'
   u=(phase-.55)/.27
   splash=max(0,1-u*3.6)
   if(splash>splashPeak)splashPeak=splash
  }
  logs.push({index:i,phase,stage,u,splash})
 }
 const gateOpen=min(1,.38+.22*(.5+.5*sin(t*.7))+.62*r)
 const frothRate=.72+.55*r
 return {logs,splashPeak,gateOpen,frothRate,rush:r}
}

// Live continuous physical comedy running in the Wolseley yard whether or not
// anybody speaks! Télesphore's overheated pine-tar caulking cauldron runs a
// 3-act 42 s cycle:
//   Act 0 (0..14s)  "Le Couvercle Saute": cedar kettle lid rattles -> POOF!
//                   Blasts 1.65 m straight up spinning like a frisbee while a
//                   tall resin-steam geyser shoots skyward & jib-ladle swings!
//   Act 1 (14..28s) "The Twist - Le Seau Fou": jib-arm swings wide, tar-bucket
//                   catches the cauldron rim and tilts sideways, catapulting
//                   Télesphore's yellow oilskin sou'wester hat & mallet skyward!
//   Act 2 (28..42s) "Double Bouillon": rapid double boil-over popping the lid
//                   twice in a row, whirling the jib-arm and launching both lid
//                   and yellow hat into the steam!
// When a visitor jams extra fat pine-knots under the cauldron (chaosLevel 1..3),
// the boil-overs run faster, higher, and wilder!
export function wolseleyYardGagState(time=0,chaosLevel=0){
 const t=Number.isFinite(time)?time:0
 const chaos=max(0,min(3,Number.isFinite(chaosLevel)?chaosLevel:0))
 const speed=1+chaos*.52
 const u=t*speed
 const actLen=14
 const cycle=((u%(actLen*3))+(actLen*3))%(actLen*3)
 const act=floor(cycle/actLen)
 const p=(cycle%actLen)/actLen
 const amp=1+chaos*.26

 let lidHop=0
 let lidTilt=0
 let lidSpin=0
 let jibYaw=sin(u*.6)*.14
 let bucketTip=0
 let hatHop=0
 let hatSpin=0
 let tarGeyser=0

 if(act===0){
  // Act 0: lid rattles -> POOF! shoots straight up spinning + resin-steam geyser
  if(p<.30){
   const k=p/.30
   lidTilt=sin(k*Math.PI*14)*.16*k*amp
   tarGeyser=.18*k
  }else if(p<.68){
   const k=(p-.30)/.38
   lidHop=sin(k*Math.PI)*1.65*amp
   lidTilt=sin(k*Math.PI*2)*.42*amp
   lidSpin=k*Math.PI*4
   jibYaw=.14+sin(k*Math.PI*3)*.48*amp
   tarGeyser=sin(k*Math.PI)*1.0
  }else{
   const k=(p-.68)/.32
   lidTilt=sin(k*Math.PI*4)*.12*(1-k)
   jibYaw=sin(k*Math.PI*2)*.18*(1-k)
  }
 }else if(act===1){
  // Act 1 (the twist!): jib-bucket catches cauldron rim -> tilts & launches yellow sou'wester hat!
  if(p<.22){
   const k=p/.22
   jibYaw=-.15+k*.92*amp
   lidTilt=k*.26*amp
  }else if(p<.72){
   const k=(p-.22)/.50
   jibYaw=(.77-k*.42)*amp
   bucketTip=sin(k*Math.PI)*1.18*amp
   lidHop=sin(k*Math.PI)*.68*amp
   lidTilt=-sin(k*Math.PI)*.58*amp
   hatHop=sin(k*Math.PI)*1.55*amp
   hatSpin=k*Math.PI*3.6
   tarGeyser=sin(k*Math.PI)*.82
  }else{
   const k=(p-.72)/.28
   jibYaw=(.35*(1-k))*amp
   bucketTip=sin(k*Math.PI*2)*.15*(1-k)
  }
 }else{
  // Act 2: double boil-over popping twice & launching both lid and yellow hat!
  if(p<.34){
   const k=p/.34
   lidHop=sin(k*Math.PI)*1.75*amp
   lidSpin=k*Math.PI*5
   lidTilt=sin(k*Math.PI*3)*.48*amp
   hatHop=sin(k*Math.PI)*1.15*amp
   hatSpin=k*Math.PI*3.2
   jibYaw=sin(k*Math.PI*2)*.66*amp
   bucketTip=sin(k*Math.PI)*.74*amp
   tarGeyser=sin(k*Math.PI)*1.0
  }else if(p<.68){
   const k=(p-.34)/.34
   lidHop=sin(k*Math.PI)*1.28*amp
   lidSpin=k*Math.PI*4
   lidTilt=-sin(k*Math.PI*2)*.42*amp
   hatHop=sin(k*Math.PI)*1.42*amp
   hatSpin=k*Math.PI*4.0
   jibYaw=-sin(k*Math.PI*2)*.58*amp
   bucketTip=sin(k*Math.PI)*.62*amp
   tarGeyser=sin(k*Math.PI)*.92
  }else{
   const k=(p-.68)/.32
   lidTilt=sin(k*Math.PI*4)*.14*(1-k)
   tarGeyser=.15*(1-k)
  }
 }

 return {
  act,
  phase:p,
  chaos,
  lidHop:max(0,lidHop),
  lidTilt,
  lidSpin,
  jibYaw,
  bucketTip,
  hatHop:max(0,hatHop),
  hatSpin,
  tarGeyser:max(0,min(1,tarGeyser))
 }
}

// Escalating Québécois reaction when a visitor jams fat pine-knots under Télesphore's tar kettle!
export function wolseleyTarSabotage(level=1){
 const lv=max(1,min(3,Number.isFinite(level)?floor(level):1))
 if(lv===1){
  return {
   level:1,
   sound:'fire',
   flag:'wolseley-sabotaged-kettle',
   line:'POUF! Tu glisses deux nœuds de pin gras sous le chaudron! Le couvercle saute de cinq pieds dans les airs pis Télesphore crie: “Heille! T’as-tu mis de la résine pure là-dessous?”'
  }
 }
 if(lv===2){
  return {
   level:2,
   sound:'clang',
   flag:'wolseley-sabotaged-kettle',
   line:'Deuxième brassée de pin gras! Le seau de goudron accroche le bord, chavire pis envoie le chapeau jaune à Télesphore droit dans les nuages: “Tabarouette, mon suroît!”'
  }
 }
 return {
  level:3,
  sound:'bell',
  flag:'wolseley-sabotaged-kettle',
  line:'Trois pelletées de résine! Le chaudron danse comme une bouilloire folle pis Delphine crie par sa fenêtre en baie: “Télesphore! Si ton goudron tombe sur mon grand livre, tu couches sur le quai!”'
 }
}

// Unpredictable 5-outcome sluice wire-lever pull: ends differently every single time!
export function wolseleySluiceOutcome(count=1,ctx={}){
 const n=max(1,Number.isFinite(count)?floor(count):1)
 const idx=(n-1)%5
 if(idx===0){
  return {
   kind:'clean-triple',
   sound:'splash',
   rewardKeep:null,
   rewardGoods:null,
   flag:'wolseley-sluice-tripped',
   line:'CLAC! Trois beaux pins blancs dévalent la glissoire comme des flèches pis lèvent un mur d’écume dans le bassin! Onésime siffle: “Propre en titi!”'
  }
 }
 if(idx===1){
  return {
   kind:'sideways-jam',
   sound:'wood',
   rewardKeep:null,
   rewardGoods:null,
   flag:'wolseley-sluice-tripped',
   line:'CRAC! Un billot croche se coince de travers à mi-pente jusqu’à temps que le suivant le déloge d’un coup de bélier! Onésime rit: “Oupelaye, ça a passé proche!”'
  }
 }
 if(idx===2){
  return {
   kind:'splash-soak',
   sound:'splash',
   rewardKeep:null,
   rewardGoods:null,
   flag:'wolseley-sluice-tripped',
   line:'SPLOUCH! Un gros pin saute par-dessus l’estacade pis arrose le banc à Delphine! Elle sort la tête: “Onésime! Mes feuilles de mesure sont trempes!”'
  }
 }
 if(idx===3){
  const firstBoot=!ctx.hasCaulkedBoot
  return {
   kind:'lost-boot',
   sound:'bell',
   rewardKeep:firstBoot?'wolseley-caulked-boot':null,
   rewardGoods:firstBoot?{peg:2}:null,
   flag:'wolseley-sluice-tripped',
   line:firstBoot
    ?'PAF! Au lieu d’un troisième billot, une vieille botte à crampons jaillit du bout de la glissoire! Onésime s’étouffe de rire: “Ben voyons! La botte à Ti-Jean perdue en mai! Garde-la pis deux chevilles!”'
    :'PAF! Un vieux bidon cabossé déboule la pente en faisant un vacarme d’enfer! Onésime hausse les épaules: “Les gars d’en haut vident encore leur cabane!”'
  }
 }
 return {
  kind:'beaver-hitchhiker',
  sound:'splash',
  rewardKeep:null,
  rewardGoods:null,
  flag:'wolseley-sluice-tripped',
  line:'WHOOSH! Un gros castor descend la glissoire sur le ventre comme en traîneau, saute au bout pis claque la queue devant le quai! Onésime crie: “Y paye même pas son passage!”'
 }
}

// 3-outcome pine-tar kettle stir (grants Télesphore's pitch-glued ladle keepsake!)
export function wolseleyTarOutcome(count=1,ctx={}){
 const n=max(1,Number.isFinite(count)?floor(count):1)
 const idx=(n-1)%3
 if(idx===0){
  return {
   kind:'glossy-pitch',
   sound:'clang',
   rewardKeep:null,
   rewardGoods:null,
   flag:'wolseley-tar-warmed',
   line:'Tu brasses le goudron noir qui sent le cèdre chaud à plein nez. Télesphore approuve: “Épais comme de la mélasse, les chaloupes vont rester sèches!”'
  }
 }
 if(idx===1){
  const firstLadle=!ctx.hasTarLadle
  return {
   kind:'glued-ladle',
   sound:'wood',
   rewardKeep:firstLadle?'wolseley-tar-ladle':null,
   rewardGoods:null,
   flag:'wolseley-tar-warmed',
   line:firstLadle
    ?'SCHLUP! La vieille louche colle raide à un copeau de cèdre pis Télesphore te la tend en riant: “Tiens, garde-la en souvenir, j’en ai forgé une neuve!”'
    :'SCHLUP! Le goudron t’attrape encore le bout du bâton! Télesphore rit: “Brasses-tu ça ou tu fais de la tire?”'
  }
 }
 return {
  kind:'resin-pop',
  sound:'fire',
  rewardKeep:null,
  rewardGoods:!ctx.gotSmokePot?{smokepot:1}:null,
  flag:'wolseley-tar-warmed',
  line:!ctx.gotSmokePot
   ?'PFFFT! Une grosse bulle de résine éclate en panache bleu! Télesphore te glisse un pot de boucane: “Garde ça pour les mouches noires!”'
   :'PFFFT! Encore une bulle de résine qui siffle vers le quai! Onésime tousse: “Télesphore, baisse ton feu!”'
 }
}
