// Veuve Pedal-Churn & Gander Creamery ("La Beurrerie du Jars de la Veuve")
// Highway 64 North at (-16242, -15025), road centerline running north-south
// at local x = +16.7 m (west edge +14.2 m):
// - Real shared two-player tandem pedal-powered butter-churn (pair kind 'churn'):
//   two visitors (or solo with Aldéric Beauchamp) sit on opposite iron tractor
//   saddles and alternate pedal strokes to spin the oak stave barrel, with five
//   unpredictable creamery finishes and non-gold/non-food craft & keepsake rewards.
// - Live continuous 3-act yard physical comedy starring Général Patate, a giant
//   territorial Toulouse gander who ambushes the milk-can stand, claims the churn
//   mounting-block, and chases cream pails across the courtyard; visitors can
//   clang the brass milk-can lid to escalate the mayhem.
// - Warm, dry corner ("Le Coin Sec") built into the recessed arched stone hearth
//   alcove of La Beurrerie: glowing parlor woodstove, steaming copper kettle,
//   drying wool socks, quilted cedar settle bench (real do:'sit' doing that
//   warms and restores wet travellers with weather-aware Québec lines).
// - Distinct silhouette (bell-cast tin mansard stone-and-board dairy + octagonal
//   conical-roofed spring-house & gander coop), zero cream signboards, sculptural
//   roadside churn-and-gander iron arch, and 3 punchy Québec-French voices.

export const VEUVE_CREAMERY_ID='veuve-gander-creamery'
export const VEUVE_CREAMERY_X=-16242
export const VEUVE_CREAMERY_Z=-15025

const {sin,cos,abs,max,min,floor,PI}=Math

// Live continuous 3-act yard comedy for Général Patate the Toulouse gander!
// Runs whether or not anybody speaks (42 s loop, sped up by chaosLevel 0..3):
//   Act 0 (0..14s)  "L'Embuscade des Bidons": Patate stalks the galvanized
//                   milk-can stand at (7.4, -2.6), lowers his neck like a lance,
//                   flaps and rams the tall can, sending the brass lid spinning
//                   skyward and flipping Noëlla's straw sunhat off the post!
//   Act 1 (14..28s) "Le Coup du Jars" (the twist!): Patate waddles across to the
//                   pedal-churn step at (1.4, 0.7), hops onto the block, flares
//                   both wings wide like a parish beadle, and pecks the brass
//                   cowbell until it swings wildly!
//   Act 2 (28..42s) "La Grande Charge": Patate tears around a furious figure-eight
//                   loop between the milk cans and the yard, tipping the cream-pail
//                   into a rolling wobble and launching both lid and sunhat high!
export function veuveGanderGagState(time=0,chaosLevel=0){
 const t=Number.isFinite(time)?time:0
 const chaos=max(0,min(3,Number.isFinite(chaosLevel)?chaosLevel:0))
 const speed=1+chaos*.52
 const u=t*speed
 const actLen=14
 const cycle=((u%(actLen*3))+(actLen*3))%(actLen*3)
 const act=floor(cycle/actLen)
 const p=(cycle%actLen)/actLen
 const amp=1+chaos*.28

 let gx=6.1,gz=-1.6,gy=0,gyaw=.45
 let wingFlap=sin(u*2.4)*.08
 let neckStretch=.15+sin(u*1.9)*.08
 let billOpen=0
 let waddle=sin(u*6.5)*.06
 let lidHop=0,lidSpin=0
 let hatHop=0,hatSpin=0
 let pailTilt=0,pailRoll=0
 let bellSwing=sin(u*1.4)*.04
 let featherBurst=0

 const lerp=(a,b,k)=>a+(b-a)*max(0,min(1,k))
 const smooth=k=>{const c=max(0,min(1,k));return c*c*(3-2*c)}

 if(act===0){
  // Act 0: stalk -> lance-charge -> ram milk can -> lid & sunhat launch!
  if(p<.28){
   const k=smooth(p/.28)
   gx=lerp(4.1,5.25,k);gz=lerp(-.6,-1.45,k)
   gyaw=1.22
   neckStretch=.25+.45*k
   wingFlap=abs(sin(u*6))*.25*amp
   waddle=sin(u*9)*.12
  }else if(p<.44){
   const k=smooth((p-.28)/.16)
   gx=lerp(5.25,5.78,k);gz=lerp(-1.45,-1.78,k)
   gy=.22*sin(k*PI)*amp
   gyaw=1.32
   neckStretch=.95
   wingFlap=.85*abs(sin(k*PI*4))*amp
   billOpen=.85
   waddle=sin(u*16)*.18
   if(k>.72)featherBurst=sin((k-.72)/.28*PI)
  }else if(p<.74){
   const k=(p-.44)/.30
   gx=lerp(5.78,5.15,smooth(k));gz=lerp(-1.78,-1.15,smooth(k))
   gyaw=1.35+sin(k*PI*2)*.35
   neckStretch=.55*(1-k*.5)
   wingFlap=.65*abs(sin(k*PI*5))*amp*(1-k*.4)
   billOpen=.55*(1-k)
   lidHop=sin(k*PI)*1.42*amp
   lidSpin=k*PI*3.4
   hatHop=k>.14?sin(((k-.14)/.86)*PI)*1.12*amp:0
   hatSpin=k>.14?(k-.14)*PI*2.8:0
   pailTilt=sin(k*PI*3)*.34*amp*(1-k*.4)
   featherBurst=k<.25?sin(k/.25*PI):0
  }else{
   const k=smooth((p-.74)/.26)
   gx=lerp(5.85,4.2,k);gz=lerp(-1.55,.2,k)
   gyaw=-2.15
   wingFlap=abs(sin(u*4))*.16
   waddle=sin(u*7)*.10
  }
 }else if(act===1){
  // Act 1 (the twist!): waddle to churn step -> hop up -> bishop wings -> peck cowbell!
  if(p<.26){
   const k=smooth(p/.26)
   gx=lerp(4.2,1.65,k);gz=lerp(.2,.72,k)
   gyaw=-1.75
   waddle=sin(u*10)*.14
   wingFlap=abs(sin(u*5))*.22*amp
  }else if(p<.42){
   const k=smooth((p-.26)/.16)
   gx=lerp(1.65,1.42,k);gz=lerp(.72,.58,k)
   gy=lerp(0,.44,k)+sin(k*PI)*.28
   gyaw=PI
   wingFlap=.92*sin(k*PI)*amp
   neckStretch=.85
   billOpen=.7
  }else if(p<.78){
   const k=(p-.42)/.36
   gx=1.42;gz=.58;gy=.44
   gyaw=PI+sin(k*PI*4)*.28
   wingFlap=(.55+abs(sin(k*PI*6))*.45)*amp
   neckStretch=.65+sin(k*PI*8)*.32
   billOpen=.9*(abs(sin(k*PI*4)))
   bellSwing=sin(k*PI*8)*.62*amp
   featherBurst=abs(sin(k*PI*3))*.55
  }else{
   const k=smooth((p-.78)/.22)
   gx=lerp(1.42,3.4,k);gz=lerp(.58,1.8,k)
   gy=lerp(.44,0,k)+sin(k*PI)*.22
   gyaw=.85
   wingFlap=.48*sin(k*PI)*amp
   bellSwing=sin(k*PI*4)*.22*(1-k)
  }
 }else{
  // Act 2: furious yard figure-eight sprint, pail tumble & double lid+hat flip!
  const ang=p*PI*2
  gx=4.5+cos(ang)*2.35
  gz=-.65+sin(ang*2)*1.95
  gy=.12*abs(sin(ang*4))*amp
  const dx=-sin(ang)*2.35
  const dz=cos(ang*2)*3.9
  gyaw=Math.atan2(dx,dz)
  neckStretch=.92
  wingFlap=(.65+abs(sin(u*11))*.45)*amp
  billOpen=.75*abs(sin(u*7))
  waddle=sin(u*16)*.20
  if(p<.55){
   const k=p/.55
   pailTilt=(.85+sin(k*PI*4)*.22)*amp
   pailRoll=k*PI*2.4
   lidHop=sin(k*PI)*1.52*amp
   lidSpin=k*PI*4.0
   hatHop=sin(k*PI)*1.24*amp
   hatSpin=k*PI*3.1
   featherBurst=k>.2&&k<.75?sin((k-.2)/.55*PI)*.85:0
  }else{
   const k=(p-.55)/.45
   pailTilt=.85*(1-smooth(k))*amp
   pailRoll=PI*2.4*(1-k*.2)
   bellSwing=sin(k*PI*5)*.32*amp*(1-k)
  }
 }

 return {
  act,phase:p,chaos,
  gx,gy,gz,gyaw,
  wingFlap:max(0,min(1.35,wingFlap)),
  neckStretch:max(0,min(1.2,neckStretch)),
  billOpen:max(0,min(1,billOpen)),
  waddle,
  lidHop:max(0,lidHop),lidSpin,
  hatHop:max(0,hatHop),hatSpin,
  pailTilt,pailRoll,
  bellSwing,
  featherBurst:max(0,min(1,featherBurst))
 }
}

// Escalating Québécois reaction when a visitor clangs the brass milk-can lid
// to rile Général Patate (level 1..3; level 3 awards his stiff wing-quill!).
export function veuveGanderSabotage(level=1,ctx={}){
 const lv=max(1,min(3,Number.isFinite(level)?floor(level):1))
 if(lv===1){
  return {
   level:1,sound:'goose',
   rewardKeep:null,rewardGoods:null,
   flag:'veuve-riled-gander',
   line:'KLANG! Tu cognes le couvercle de bidon! Général Patate baisse le cou comme une baïonnette pis fonce sur la cour. Noëlla crie du perron: “Heille! T’as réveillé le maire!”'
  }
 }
 if(lv===2){
  return {
   level:2,sound:'goose',
   rewardKeep:null,rewardGoods:null,
   flag:'veuve-riled-gander',
   line:'Deuxième coup de bidon! Patate embarque sur le banc de la baratte, claque des ailes pis fait sonner la cloche à vache! Côme lâche son seau: “Maudit jars, lâche mes bottes!”'
  }
 }
 const firstQuill=!ctx.hasGanderQuill
 return {
  level:3,sound:'goose',
  rewardKeep:firstQuill?'veuve-gander-quill':null,
  rewardGoods:firstQuill?{ink:1}:null,
  flag:'veuve-riled-gander',
  line:firstQuill
   ?'KLANG-KLANG! Patate vire en tornade de plumes grises, fait revoler le chapeau de paille à Noëlla pis laisse une grosse plume d’aile à tes pieds! Aldéric rit: “Garde-la avec un pot d’encre, ça écrit tout seul!”'
   :'KLANG-KLANG! Général Patate reprend sa charge autour des bidons pendant que Côme grimpe sur sa charrette: “Noëlla, enferme ton général!”'
 }
}

// Unpredictable 5-outcome finish for the Tandem Pedal Butter-Churn!
// Ends differently every single batch; two players pedalling together unlock
// Aldéric's carved maple-leaf butter stamp + waxed dairy linen (NO gold/food!).
export function veuveChurnOutcome(batchNum=1,ctx={}){
 const n=max(1,Number.isFinite(batchNum)?floor(batchNum):1)
 const paired=!!ctx.paired
 const idx=(n-1)%5
 if(idx===0){
  const grantStamp=paired&&!ctx.hasButterStamp
  return {
   kind:'golden-print',
   sound:'bell',
   rewardKeep:grantStamp?'veuve-butter-stamp':null,
   rewardGoods:grantStamp?{cloth:1}:null,
   flag:'veuve-churned-butter',
   line:paired
    ?(grantStamp
     ?'CLAC! À deux sur les pédales, la crème prend d’un coup sec! Aldéric sort une motte dorée pis te tend son moule en merisier avec un linge de laiterie: “Solide la cadence, les amis!”'
     :'CLAC! Deux paires de jambes en mesure, pis la baratte verrouille sur du beurre fin comme de la soie! Noëlla applaudit du Coin Sec.')
    :'CLAC! Toi pis Aldéric sortez une belle motte ferme. Il essuie son front: “Bon coup de jarret! Mais à deux voyageurs sur les selles, on bat ça en moitié moins de temps.”'
  }
 }
 if(idx===1){
  return {
   kind:'buttermilk-geyser',
   sound:'plunge',
   rewardKeep:null,rewardGoods:null,
   flag:'veuve-churned-butter',
   line:paired
    ?'POP! Trop vite sur le pédalier! La bonde de cèdre saute au plafond pis arrose le bec à Général Patate de babeurre! Le jars recule en criant comme un sifflet de bateau.'
    :'POP! La bonde de cèdre lâche un jet blanc droit sur les bottes à Côme! Aldéric part à rire: “Oupelaye, j’avais trop serré le ressort!”'
  }
 }
 if(idx===2){
  return {
   kind:'foam-volcano',
   sound:'wood',
   rewardKeep:null,rewardGoods:null,
   flag:'veuve-churned-butter',
   line:'PFFFT! Trop d’air dans le baril: un gros chapeau de crème fouettée soulève le couvercle de chêne comme un nuage d’hiver! Noëlla lève les yeux au ciel: “Encore de la neige au mois de juillet!”'
  }
 }
 if(idx===3){
  const giveGrease=!ctx.gotGrease
  return {
   kind:'chain-slip',
   sound:'clang',
   rewardKeep:null,
   rewardGoods:giveGrease?{grease:1}:null,
   flag:'veuve-churned-butter',
   line:giveGrease
    ?'ZING! La chaîne saute de la grande roue au dernier tour pendant que le baril continue de virer tout seul! Aldéric te glisse une boîte de graisse: “Tiens, c’est ta paye de mécanicien!”'
    :'ZING! La chaîne échappe encore deux dents pis le volant de fonte siffle tout seul! Aldéric s’essuie les mains: “Faut pas pédaler comme si le diable courait après!”'
  }
 }
 const firstPaddle=!ctx.hasGanderPaddle
 return {
  kind:'gander-verdict',
  sound:'goose',
  rewardKeep:firstPaddle?'veuve-gander-paddle':null,
  rewardGoods:null,
  flag:'veuve-churned-butter',
  line:firstPaddle
   ?'HONK! Général Patate s’approche du robinet, inspecte le baril d’un œil sévère pis te lance une palette à beurre rongée du bec! Noëlla rit: “Garde-la, y vient de te nommer aide-beurrier!”'
   :'HONK! Patate vient encore vérifier le robinet de cuivre comme un inspecteur du comté, donne un coup de bec au baril pis repart fier comme un paon.'
 }
}

// Warm, dry corner ("Le Coin Sec") inside La Beurrerie's recessed stone hearth:
// restores stamina to 100, reacts to rain/evening/winter, and awards Noëlla's
// flannel-wrapped boot-drying stone + dry linen dressing on first rest!
export function veuveDryCornerOutcome(count=1,ctx={}){
 const n=max(1,Number.isFinite(count)?floor(count):1)
 const firstStone=!ctx.hasHearthStone
 const giftKeep=firstStone?'veuve-hearth-stone':null
 const giftGoods=firstStone?{dressing:1}:null
 if(ctx.isRain){
  return {
   kind:'rain-shelter',sound:'fire',
   rewardKeep:giftKeep,rewardGoods:giftGoods,
   flag:'veuve-warmed-corner',
   line:firstStone
    ?'La pluie bat la tôle dehors, mais le poêle ronfle doux dans le Coin Sec pis tes bottes fument déjà. Noëlla te glisse sa pierre chaude en flanelle pis du linge sec: “Mets ça dans tes bottes à soir, mon ami.”'
    :'Sec au chaud pendant que la 64 dégouline! La bouilloire de cuivre chante sur le rond de fonte pis la fatigue tombe des épaules.'
  }
 }
 if(ctx.isWinter){
  return {
   kind:'winter-hearth',sound:'fire',
   rewardKeep:giftKeep,rewardGoods:giftGoods,
   flag:'veuve-warmed-corner',
   line:firstStone
    ?'Tu te cales sur le banc de catalogne devant la braise rouge. Noëlla te tend une pierre de poêle cousue dans la flanelle pis du linge sec: “Garde-la dans tes mitaines sur la 64!”'
    :'Dehors le givre craque; icitte le bouleau sec sent bon pis la chaleur te rentre jusqu’aux os.'
  }
 }
 if(ctx.isEvening){
  return {
   kind:'evening-glow',sound:'fire',
   rewardKeep:giftKeep,rewardGoods:giftGoods,
   flag:'veuve-warmed-corner',
   line:firstStone
    ?'À la brunante, la grille du poêle éclaire tout le Coin Sec. Noëlla t’offre une pierre chaude enveloppée de flanelle pis un bout de toile sèche: “Les voyageurs de soir méritent les pieds secs.”'
    :'La lampe de cuivre vacille doux, la bouilloire chuchote pis même Général Patate dort enfin dans son enclos.'
  }
 }
 const dryLines=[
  firstStone
   ?'Tu t’assois sur le banc garni de catalogne à côté du poêle qui ronronne. Noëlla te tend une pierre chaude en flanelle pis du linge sec: “Au cas où la pluie te pogne avant Lavigne!”'
   :'Le banc de cèdre est sec, le poêle sent le bouleau pis la bouilloire ronfle doux. Difficile de repartir sur la route 64.',
  'Les bas de laine sèchent au-dessus du poêle pis le bois craque doucement. Tes jambes reprennent tout leur souffle.',
  'Depuis le Coin Sec tu vois Général Patate faire sa ronde dans la cour, sans qu’il ose mettre une patte sur le seuil de pierre.'
 ]
 return {
  kind:'dry-rest',sound:'fire',
  rewardKeep:giftKeep,rewardGoods:giftGoods,
  flag:'veuve-warmed-corner',
  line:dryLines[(n-1)%dryLines.length]
 }
}

export const veuveGanderCreamery={
 id:VEUVE_CREAMERY_ID,size:'cluster',kind:'Pedal-churn creamery & dry-corner hearth',on:'road',
 name:'Veuve Pedal-Churn Creamery',x:VEUVE_CREAMERY_X,z:VEUVE_CREAMERY_Z,yaw:0,r:44,view:420,
 text:'A stone-and-board creamery beside Highway 64 where two travellers can pedal a geared oak butter-churn together, a bossy Toulouse gander ambushes the milk-can stand, and a recessed stone hearth alcove offers a warm, dry corner out of the rain.',
 sight:[
  [12,-4,15],[2,-1,13],[-9,-2,12],[-6,11,12],[7,-2,11],[1,8,11]
 ],
 buildings:[
  {id:'dry-corner-house',type:'store',custom:'veuve-dry-corner-house',x:-10.2,z:-2.4,a:1.57,name:'La Beurrerie & Le Coin Sec',paint:0xdcd5c4,seed:611,open:true},
  {id:'spring-house',type:'cabin',custom:'veuve-spring-house',x:-6.2,z:10.6,a:1.40,name:'La Laiterie de Source',paint:0xcfc9ba,seed:612,open:false},
  {id:'privy',type:'privy',x:-15.8,z:12.8,a:1.57,name:'Creamery Privy',paint:0x5b6b64,seed:613}
 ],
 props:[
  {id:'veuve-pedal-churn-yard',type:'sawhorse',custom:'veuve-pedal-churn-yard',x:0,z:0,a:0,fixed:true},
  {id:'milk-cart',type:'cart',x:6.8,z:8.2,a:-.48},
  {id:'birch-woodpile',type:'woodpile',x:-13.2,z:4.8,a:.15},
  {id:'yard-bench',type:'bench',x:-4.6,z:3.6,a:1.35},
  {id:'road-lantern',type:'lantern',x:10.4,z:-4.8,a:0},
  {id:'hearth-lantern',type:'lantern',x:-5.6,z:-4.8,a:0}
 ],
 paths:[
  [14.8,-2.6,7.8,-2.6,3.2],
  [7.8,-2.6,1.4,-1.8,2.6],
  [1.4,-1.8,-6.6,-2.2,2.4],
  [1.4,-1.8,-3.6,9.2,2.2],
  [14.8,-6.6,10.6,-5.8,2.2]
 ],
 beasts:[
  {id:'patate',kind:'gander',name:'Général Patate',coat:'toulouse',size:1.18,shy:0,x:5.2,z:-1.4,r:0,routine:'veuve-gander'},
  {kind:'horse',x:7.8,z:11.6,n:1,a:-.95},
  {kind:'cat',x:-6.4,z:-3.6,n:1},
  {kind:'hen',x:-12.4,z:7.6,n:3}
 ],
 doings:[
  {id:'pedal-butter-churn',do:'churn',x:1.4,z:-1.8,reach:3.8,sound:'creak',flag:'veuve-churned-butter',
   label:'Climb onto the tandem pedal butter-churn',
   pair:{
    kind:'churn',wait:10,reach:11,leave:8,
    resident:'alderic',residentName:'Aldéric Beauchamp',
    verb:'Pedal the butter-churn with',solo:'Pedal with Aldéric Beauchamp',
    secs:45,sound:'creak'
   }},
  {id:'rile-gander',do:'veuve-gander-gag',x:7.0,z:-2.6,reach:3.8,sound:'goose',shared:true,flag:'veuve-riled-gander',
   label:'Clang the brass milk-can lid to rile Général Patate',
   lines:[
    'KLANG! Général Patate drops his neck like a bayonet and charges straight at the milk-can stand!'
   ]},
  {id:'warm-dry-corner',do:'sit',x:-7.80,z:-1.92,y:.78,a:1.57,reach:3.4,sound:'fire',flag:'veuve-warmed-corner',
   label:'Sit in the warm, dry corner beside the parlor woodstove',
   lines:[
    'Dry cedar warmth rolls off the glowing cast-iron stove while the copper kettle hums softly.'
   ],
   rain:'Rain hammers on the standing-seam tin roof while your wet boots steam beside the stone hearth.',
   evening:'Orange embers flicker through the stove grate and warm the catalogne bench.',
   winter:'Dry birchwood crackles in the parlor stove while frost rims the oculus glass.'}
 ],
 finds:[
  {id:'hearth-linen-basket',x:-8.6,z:-2.9,y:.75,label:'Check the wicker linen basket by the dry-corner stove',text:'Folded waxed dairy linen and clean bandage cloth aired warm beside the stone chimney.',give:{cloth:2,dressing:1}},
  {id:'churn-tool-tote',x:2.6,z:-4.0,y:.75,label:'Open Aldéric’s tin sprocket box beside the pedal churn',text:'A wrench set, a jar of thick sprocket grease, and a brass oiler.',give:{tools:1,grease:1,oil:1}},
  {id:'spring-house-crate',x:-3.2,z:8.8,y:.8,label:'Check the cool cedar crate outside the spring-house door',text:'Seasoned ash churn-pegs, oiled harness leather, and spruce gum.',give:{peg:2,leather:1,gum:1}}
 ],
 people:[
  {id:'noella',name:'Noëlla Lavoie',sex:'f',age:52,craft:'dairy-mistress & dry-corner keeper',
   looks:'blue-checked apron, braided bun pinned with a birch skewer, dry smile',temper:'warm',
   day:[[6,'dry-corner-house','stokes the dry-corner woodstove and hangs wool socks'],[10,[-5.2,-1.6],'shakes her broom at Général Patate by the milk cans'],[14,[-5.8,-3.2],'sets fresh linen out in the dry-corner alcove'],[19,'dry-corner-house','keeps the evening kettle humming for wet Highway 64 travellers']],
   home:'dry-corner-house',
   trade:{sells:{food:3,bannock:2,oatcakes:2,maple:3,cloth:3},buys:{berries:5,maple:5,wood:4}},
   lines:{
    hello:[
     'Entre te sécher dans le Coin Sec, mon ami! Le poêle ronfle pis les bas sèchent vite.',
     'Fais attention à Général Patate près des bidons. Y se prend pour le maire du canton!',
     'Embarque sur la baratte à deux pédales avec Aldéric, ou amène un ami pour voir ça virer!'
    ],
    again:[
     'T’as-tu vu mon chapeau de paille revoler encore? Maudit jars, pas moyen de laisser un bidon tranquille!',
     'Le Coin Sec est toujours ouvert quand ça mouille sur la 64. Assieds-toi près du poêle.'
    ],
    evening:['Je laisse la bouilloire pis la lampe allumées tard. Les voyageurs trempés trouvent toujours leur place.'],
    rain:['Viens vite sous l’arche! C’est sec en titi à côté du poêle pis ça sent le bouleau chaud.'],
    winter:['En janvier le Coin Sec sauve ben des orteils gelés. Prends une pierre chaude avant de repartir!'],
    known:['Merci pour la chaîne neuve! Aldéric pédale comme un jeune homme astheure.'],
    trouble:['Hé là, range ça tout de suite! Général Patate mord plus fort que ton jouet.'],
    about:[
     'Aldéric a pris deux vieux vélos pour bâtir sa baratte. Ça marche en fou quand deux paires de jambes s’accordent!',
     'Pauvre Côme: y livre le lait depuis trois ans pis y court encore devant un jars de vingt livres!'
    ]
   }},
  {id:'alderic',name:'Aldéric Beauchamp',sex:'m',age:47,craft:'tandem pedal-churn builder & mechanic',
   looks:'grease-smudged bicycle cap, rolled flannel sleeves, brass oiler in belt',temper:'proud',
   day:[[6,[.2,-3.4],'oils the tandem butter-churn sprocket chain'],[10,[2.9,-3.2],'tests the iron flywheel balance on the pedal churn'],[14,[-1.4,1.2],'carves birchwood maple-leaf butter stamps'],[19,[.6,-3.2],'wipes down the brass churn hoops by lantern light']],
   lines:{
    hello:[
     'Embarque sur une selle, mon gars! Si t’es deux, pédalez en mesure pis la baratte chante!',
     'Pas d’ami dans la cour? Pas de trouble, je saute sur l’autre selle pis je te donne la réplique!',
     'Si t’as une barre de fer pis de la graisse, mon pignon échappe une dent depuis mardi.'
    ],
    again:[
     'Oupelaye, la bonde a-tu encore sauté? Faut garder le rythme égal sur les pédales!',
     'Général Patate aime ben sonner ma cloche à vache. Au moins ça attire le monde de la 64!'
    ],
    evening:['Le soir je graisse les roulements tranquille. Rien de plus beau qu’un volant de fonte qui tourne droit.'],
    rain:['Sous la pluie la courroie glisse un peu, faque va te sécher au Coin Sec chez Noëlla avant!'],
    winter:['L’hiver on rentre la crème dans la laiterie de source, sinon le beurre gèle en pierre.'],
    known:['Solide la cheville neuve! La chaîne mord sec pis le baril vire comme une horloge.'],
    trouble:['Touche pas à mes rayons de roue! J’ai pris trois hivers à centrer ce volant-là.'],
    about:[
     'Noëlla dit que ma baratte fait trop de bruit, mais c’est elle qui vend tout le beurre au marché!',
     'Côme jure que Patate l’attend caché derrière les bidons. Franchement, y a peut-être raison.'
    ]
   }},
  {id:'come',name:'Côme Gagné',sex:'m',age:34,craft:'Highway 64 milk-can carter',
   looks:'galvanized milk-can lid used like a buckler, dusty boots, nervous grin',temper:'jumpy',
   day:[[6,[8.2,-1.4],'unloads morning cream cans off the Highway 64 cart'],[10,[8.4,-3.8],'watches Général Patate warily from beside the milk-can stand'],[14,[5.6,6.4],'checks the harness buckles on his milk cart'],[19,[8.2,-4.4],'counts empty cream cans under the roadside lantern']],
   lines:{
    hello:[
     'Psst! Regarde si le jars est derrière les bidons avant d’avancer. Y m’a déjà pincé le mollet!',
     'Cogne surtout pas le couvercle en cuivre, sinon Général Patate vire fou raide!',
     'Si t’es trempé de la 64, va t’asseoir au Coin Sec chez Noëlla. Le jars ose pas rentrer là.'
    ],
    again:[
     'Encore mon seau par terre! Tabarouette, un jour je livre le lait par-dessus la clôture!',
     'T’as-tu essayé la baratte à deux selles? Moi j’ose pas monter dessus tant que Patate rôde.'
    ],
    evening:['À la brunante le jars rentre enfin dans son enclos. C’est ma seule heure de paix sur la 64!'],
    rain:['La pluie me dérange pas, c’est le jars mouillé qui court deux fois plus vite!'],
    winter:['En janvier Patate glisse sur la glace devant les bidons. C’est ma petite revanche.'],
    known:['Bon travail sur la chaîne à Aldéric! Au moins mes bidons se vident plus vite astheure.'],
    trouble:['Hé, pointe pas ça icitte! Un coup de bruit pis le jars me saute dans le dos!'],
    about:[
     'Noëlla garde le meilleur coin chaud entre Verner pis Lavigne. Ses pierres de poêle valent de l’or.',
     'Aldéric est ben fin, mais y rit trop fort chaque fois que Patate fait revoler mon chapeau.'
    ]
   }}
 ],
 jobs:[
  {id:'veuve-gander-creamery.churn-chain',giver:'alderic',title:'Forged Sprocket Pin for the Tandem Churn',kind:'build',
   offer:'Ma chaîne de pédalier échappe une dent quand deux voyageurs poussent fort. Apporte-moi une barre de fer pis de la graisse pour refaire le maillon. Je te paie en outils, deux linges de laiterie, deux pots de graisse pis deux chevilles.',
   ask:'Help Aldéric re-pin the tandem butter-churn sprocket chain',
   steps:[
    {do:'bring',good:'bar',n:1,to:'veuve-gander-creamery.alderic',
     text:'Aldéric fait tinter la barre sur le volant de fonte: “Bon acier! Rejoins-moi à la baratte avec la graisse.”',
     log:'Brought a steel billet to Aldéric Beauchamp at Veuve.'},
    {do:'mend',good:{grease:1},at:'veuve-gander-creamery',x:1.4,z:-1.8,label:'Pin and grease the tandem churn sprocket chain',
     text:'Tu chasses la cheville neuve dans le maillon pis tu graisses les dents. Les deux pédaliers tournent sans un seul jeu.',
     log:'Re-pinned and greased Aldéric’s tandem pedal butter-churn at Veuve.'}
   ],
   reward:{tools:1,cloth:2,grease:2,peg:2},after:'Une chaîne qui mord droit! Deux voyageurs peuvent pédaler à fond sans sauter une dent.'}
 ]
}
