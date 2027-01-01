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
// - Distinct silhouette (bell-cast copper mansard stone-and-board dairy + octagonal
//   conical-roofed spring-house & gander coop), zero cream signboards, sculptural
//   roadside churn-and-gander iron arch, and 3 punchy Québec-French voices.

export const VEUVE_CREAMERY_ID='veuve-gander-creamery'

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
   ?'Tu t’assois sur le banc garni de catalogne à côté du poêle qui ronronne. Noëlla te tend une pierre chaude en flanelle pis du linge sec: “Au cas où la pluie te pogne avant Chalk Hive!”'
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

