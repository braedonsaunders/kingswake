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
export const SLIDE_X=-34040
export const SLIDE_Z=40

const {sin,abs,max,min,floor}=Math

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

export const wolseleyTimberSlide={
 id:SLIDE_ID,size:'cluster',kind:'Timber-slide chute & boom landing',on:'shore',
 name:'Wolseley Timber-Slide',x:SLIDE_X,z:SLIDE_Z,yaw:0,r:48,view:440,
 text:'A forty-six-metre wet timber-crib log slide plunging down a granite bluff into a chained pine boom pond on the West Arm, where Télesphore’s boiling pine-tar kettle blows its lid and flips his yellow sou’wester, a catslide shanty faces a gambrel-roofed bay-window tally house, and crossed peavey-poles mark the wharf.',
 sight:[
  [-12,12,14],[-6,0,14],[6,0,14],[0,-12,10],[1,12,10],[24,-4,14],[32,0,15]
 ],
 buildings:[
  {id:'slide-shanty',type:'house',custom:'wolseley-slide-shanty',x:0.0,z:-11.5,a:-1.35,name:'Cabane du Glisseur',paint:0x6d5a46,seed:211,open:true},
  {id:'tally-shed',type:'store',custom:'wolseley-tally-shed',x:0.5,z:12.0,a:-1.72,name:'Bureau du Mesureur',paint:0x7c7468,seed:212,open:true},
  {id:'rollway-cabin',type:'cabin',x:26.0,z:-10.5,a:.25,name:'Upper Rollway Watch-Cabin',paint:0x685543,seed:213},
  {id:'privy',type:'privy',x:11.0,z:18.0,a:2.8,name:'Slide-Camp Privy',paint:0x595147,seed:214}
 ],
 props:[
  {id:'timber-slide',type:'raft',custom:'wolseley-timber-slide',x:0,z:0,a:0,fixed:true},
  {id:'wharf-bench',type:'bench',x:-6.8,z:9.2,a:1.57},
  {id:'yard-woodpile',type:'woodpile',x:6.6,z:-7.4,a:.2},
  {id:'repair-sawhorse',type:'sawhorse',x:-6.2,z:-8.4,a:.45},
  {id:'shore-canoe',type:'canoe',x:-9.2,z:-11.8,a:1.25},
  {id:'wharf-lantern',type:'lantern',x:-9.6,z:10.6,a:0},
  {id:'shanty-lantern',type:'lantern',x:-4.6,z:-7.6,a:0}
 ],
 paths:[
  [-9.5,11.5,-2.5,6.5,2.4],
  [-2.5,6.5,-2.0,-8.5,2.2],
  [-2.5,6.5,1.0,10.0,2.2],
  [2.5,-8.5,21.5,-8.5,2.0]
 ],
 beasts:[
  {kind:'dog',x:-4.8,z:-6.2,n:1},
  {kind:'hen',x:5.2,z:-14.5,n:3}
 ],
 doings:[
  {id:'trip-sluice',do:'wolseley-sluice',x:-5.8,z:-4.2,reach:3.8,sound:'splash',shared:true,flag:'wolseley-sluice-tripped',
   label:'Pull Onésime’s red sluice wire-lever and see what shoots down the chute',
   lines:[
    'CLAC! The upper headgate flies wide and pine sticks thunder down forty-six metres of wet tamarack into the boom pond!'
   ],
   evening:'Wet pine sticks flash amber past the lower lantern and throw silver-gold spray across the dark bay.'},
  {id:'stoke-tar-kettle',do:'wolseley-gag',x:-5.2,z:5.4,reach:3.6,sound:'fire',shared:true,flag:'wolseley-sabotaged-kettle',
   label:'Jam fat pine-knots under Télesphore’s boiling tar kettle to make it blow',
   lines:[
    'POUF! The cedar lid rockets skyward, the tar-bucket tips, and Télesphore’s yellow sou’wester takes flight!'
   ]},
  {id:'warm-pine-tar',do:'wolseley-tar',x:-4.4,z:4.6,reach:3.4,sound:'clang',shared:true,flag:'wolseley-tar-warmed',
   label:'Stir Télesphore’s bubbling pine-tar cauldron with the long iron ladle',
   lines:[
    'Rich black pine-tar bubbles up with sweet cedar steam curling toward the wharf.'
   ],
   evening:'Amber embers under the cauldron light the rising resin steam across the West Arm.'},
  {id:'take-scaling-stamp',do:'take',x:0.8,z:9.6,reach:3.2,keep:'wolseley-scaling-stamp',flag:'wolseley-took-stamp',
   label:'Pocket a spare iron Wolseley timber-scaling hammer-stamp off the tally bench',
   lines:[
    'You lift a heavy iron W-crown hammer-stamp off Delphine’s bench. She grins: “Frappe franc dans le bois mouillé!”'
   ],
   again:['Only Delphine’s working brass caliper and chalk ledger remain on the tally bench.']}
 ],
 finds:[
  {id:'shanty-tin',x:-2.2,z:-7.8,y:.9,label:'Check the brass tobacco tin by the red Dutch door',text:'A bottle of pine-lamp oil, two oak boom-pegs, and a tin of spruce gum.',give:{oil:1,peg:2,gum:1}},
  {id:'tally-chest',x:3.4,z:10.4,y:.8,label:'Open the oiled cedar box beside the bay-window tally house',text:'A steel boom-bar, a jar of thick winch grease, and a splitting wedge.',give:{bar:1,grease:1,wedge:1}},
  {id:'wharf-coil',x:-14.5,z:12.4,y:.7,label:'Inspect the waxed canvas gear-bag by the wharf bollard',text:'Waterproof tally ink, oiled harness leather, and a brass wharf alarm-bell.',give:{ink:1,leather:1,tripbell:1}}
 ],
 people:[
  {id:'onesime',name:'Onésime Lafond',sex:'m',age:56,craft:'master slide-keeper',
   looks:'red-checked flannel shirt, caulked leather river-boots, knit wool tuque, dry grin',temper:'dry',
   day:[[6,[-5.2,-4.6],'hammers the morning headgate wedges'],[10,[-2.6,-6.8],'hammers wet chute timber wedges'],[14,[-4.8,-3.2],'tallies white-pine runs into the boom pond'],[19,'slide-shanty','reads the evening sluice ledger']],
   lines:{
    hello:[
     'Garde ta chaloupe au sud de l’estacade, mon ami! Un pin de seize pieds, ça arrête pas vite.',
     'Tire le levier rouge à côté du pilier si t’as le goût de voir ce qui descend à matin!',
     'Reste loin du chaudron à Télesphore quand le couvercle se met à danser.'
    ],
    again:[
     'Entends-tu ça siffler dans les planches mouillées? Doux comme du beurre, astheure!',
     'Une fois c’est des pins, l’autre fois c’est un castor ou la botte à Ti-Jean!'
    ],
    evening:['À la brunante je baisse la vanne à moitié pis j’allume les fanaux du quai.'],
    rain:['Sous la pluie la glissoire se graisse toute seule. Pas mêlant!'],
    winter:['En janvier on glace le dalot au seau d’eau. Les billots partent comme des boulets!'],
    known:['Bon coup de main sur l’estacade! La chaîne va tenir tout l’automne, astheure.'],
    trouble:['Heille, touche pas au fil de la vanne avec ça! Quarante cordes de pin vont nous tomber dessus!'],
    about:[
     'Delphine voit un billot creux à travers sa fenêtre en baie avant même qu’y arrête de flotter!',
     'Télesphore bourre trop son feu. Son couvercle va finir par percer le toit!'
    ]
   }},
  {id:'delphine',name:'Delphine Chouinard',sex:'f',age:44,craft:'Crown timber scaler',
   looks:'dark slate wool skirt, brass scaling rule under her arm, chalk-dusted apron, neat braid',temper:'brisk',
   day:[[6,'tally-shed','squares the morning Crown log-book'],[10,[-1.4,9.2],'tallies white-pine board-feet off the wharf'],[14,[-6.2,10.4],'checks raft-tow bills with steam-tug skippers'],[19,'tally-shed','inks the evening scale totals by lamp']],
   home:'tally-shed',
   trade:{sells:{ink:3,oil:3,wood:3,peg:2,grease:2,cloth:3},buys:{wood:5,furs:6,fish:4}},
   lines:{
    hello:[
     'Bienvenue au quai! Prends une vieille étampe en fer sur mon banc si tu veux un souvenir.',
     'Accoste au quai sud, y a six pieds d’eau claire jusqu’aux poteaux.',
     'Garde l’œil sur le chaudron à Télesphore: quand ça saute, ça revole partout!'
    ],
    again:[
     'Quarante mille pieds mesurés avant midi, pis juste une vague d’Onésime sur mes papiers!',
     'As-tu tiré le levier de la glissoire? Des fois y descend ben autre chose que du pin blanc.'
    ],
    evening:['Je garde ma fenêtre en baie allumée jusqu’à neuf heures pour les remorqueurs en retard.'],
    rain:['La craie tient mal sous la pluie, faque je frappe fort au marteau d’étampe!'],
    winter:['En hiver je mesure en haut du cap avant que le printemps ouvre la glissoire.'],
    known:['Belle job sur la chaîne du quai! Arrête prendre un abri quand le vent monte.'],
    trouble:['Tasse-toi de mon grand livre! Un pot d’encre renversé pis je recommence toute la semaine.'],
    about:[
     'Onésime reconnaît chaque planche qui craque dans la glissoire juste à l’oreille.',
     'Télesphore fait bouillir son goudron si fort que même les mouettes se tiennent loin!'
    ]
   }},
  {id:'telesphore',name:'Télesphore Giroux',sex:'m',age:49,craft:'boom-man & tar-kettle caulker',
   looks:'tar-smudged canvas trousers, rolled flannel sleeves, iron caulking mallet, pine-resin scent',temper:'warm',
   day:[[6,[-4.8,5.6],'splits cedar firewood under the pine-tar kettle'],[10,[-11.8,11.6],'hammers the chained cedar boom rings off the wharf'],[14,[-4.2,3.6],'stirs the bubbling pine-tar kettle'],[19,[-4.8,5.8],'stirs the glowing tar kettle at dusk']],
   lines:{
    hello:[
     'Touche pas à mon feu avec tes nœuds de pin gras! Mon couvercle a déjà sauté deux fois à matin!',
     'Donne un coup de louche dans le goudron si tu veux, mais garde tes manches loin du bord!',
     'Si t’as une barre d’acier, ma cheville d’estacade a lâché hier soir au bout du quai.'
    ],
    again:[
     'Oupelaye! Encore le couvercle qui revole! Un jour mon suroît va tomber dans la baie.',
     'Rien ne bat l’odeur du goudron chaud pis des braises de cèdre à la brunante.'
    ],
    evening:['Je laisse un lit de braises douces sous le chaudron jusqu’à la nuit pour éclairer le quai.'],
    rain:['Le goudron chaud crache sous la pluie! Recule d’un pas quand ça pétille.'],
    winter:['L’hiver on répare les chaînes au marteau pis à la graisse avant le dégel.'],
    known:['Solide en titi ta cheville! Même un gros coup de vent d’ouest va pas la bouger.'],
    trouble:['Recule du chaudron, toi! Du goudron bouillant sur tes bottes, ça part pas au savon!'],
    about:[
     'Onésime jure que sa glissoire est droite, mais ses billots arrosent toujours le quai!',
     'Delphine a la plus belle fenêtre sur toute la baie, tant que mon goudron saute pas dessus.'
    ]
   }}
 ],
 jobs:[
  {id:'wolseley-timber-slide.boom-chain',giver:'telesphore',title:'Forged Pin for the West Boom-Chain',kind:'build',
   offer:'Le gros clapot d’hier a coupé la cheville de l’estacade sud. Apporte-moi une barre d’acier pis aide-moi à graisser une cheville neuve sur le quai. Je te paie en bons outils, acier neuf, crampons pis gomme d’épinette.',
   ask:'Help Télesphore re-pin the Wolseley log-boom chain',
   steps:[
    {do:'bring',good:'bar',n:1,to:'wolseley-timber-slide.telesphore',
     text:'Télesphore fait sonner la barre sur son chaudron: “Bon acier! Rejoins-moi au bout du quai avec la graisse.”',
     log:'Brought a steel bar to Télesphore Giroux at Wolseley Timber-Slide.'},
    {do:'mend',good:{grease:1},at:'wolseley-timber-slide',x:-14.8,z:11.6,label:'Drive the greased iron shackle-pin into the south boom-chain ring',
     text:'Tu chasses la cheville graissée dans le gros anneau de fer. L’estacade se tend sec et net sur le bassin.',
     log:'Re-pinned the south cedar log-boom chain at Wolseley Timber-Slide.'}
   ],
   reward:{tools:1,nsteel:1,spikes:2,gum:2},after:'Une chaîne raide comme une corde de violon. Pas un billot va filer!'
  }
 ]
}
