// Veuve River Scaling Yard & Culler's Shanty ("Chantier de Mesurage de la Veuve")
// Highway 64 North at (-16242, -15025), road centerline running north-south
// at local x = +16.7 m (west edge +14.2 m):
// live runaway ratchet-pawl boom-crane pendulum comedy (3-act loop that visitors
// can make worse by kicking Gidéon's brake wedge loose), unpredictable Highway 64
// weigh-scale & branding-brazier outcomes, non-gold/non-food craft & keepsake
// rewards, emblem-only signage (zero cream boards), distinct cupola Culler's
// Shanty vs sliding-door hoist-hood Scale House, and 3 punchy Québec-French voices.

export const VEUVE_YARD_ID='veuve-scaling-yard'
export const VEUVE_YARD_X=-16242
export const VEUVE_YARD_Z=-15025

const {sin,abs,max,min,floor}=Math

// Deterministic state for the pivoting timber boom-crane hoist, suspended
// waney-pine baulk sway, and branding-brazier heat across client and server.
export function veuveHoistState(time=0,hoistBoost=0,brandBoost=0){
 const t=Number.isFinite(time)?time:0
 const h=max(0,min(1,hoistBoost||0))
 const b=max(0,min(1,brandBoost||0))
 const swingRate=.32+h*.55
 const jibYaw=-.35+sin(t*swingRate)*(.42+h*.32)
 const cableDrop=2.35+sin(t*(swingRate*1.4)+.6)*(.35+h*.45)
 const sway=sin(t*1.45)*.035*(1+h*.8)
 const brandHeat=min(1,.56+sin(t*2.4)*.14+b*.38)
 return {jibYaw,cableDrop,sway,brandHeat,hoistBoost:h,brandBoost:b}
}

// Live continuous physical comedy running in the Veuve yard whether or not
// anybody speaks! Gidéon's worn winch ratchet-pawl slips on a 3-act 42s cycle:
//   Act 0 (0..14s)  "The Slip-and-Bong": boom lifts the 2-ton pine baulk -> pawl
//                   skips -> baulk plummets with a shuddering bounce, knocking
//                   Philémon's red lunch-tin soaring off the rollway & shaking
//                   Eulalie's roadside brass weigh-beam!
//   Act 1 (14..28s) "The Twist - Spin-Out Weathervane": uneven timber-dogs tilt
//                   the massive baulk 24 deg nose-down and spin it wildly like a
//                   windmill before snapping back!
//   Act 2 (28..42s) "The Double Yo-Yo": pawl skips twice in a row, bouncing the
//                   baulk like a yo-yo, spinning the winch crank backward, and
//                   launching both lunch-tin and tally-bucket sky-high!
// When a visitor kicks the winch-brake wedge loose (chaosLevel 1..3), the whole
// rig goes into faster, wilder pendulum overdrive!
export function veuveYardGagState(time=0,chaosLevel=0){
 const t=Number.isFinite(time)?time:0
 const chaos=max(0,min(3,Number.isFinite(chaosLevel)?chaosLevel:0))
 const speed=1+chaos*.55
 const u=t*speed
 const actLen=14
 const cycle=((u%(actLen*3))+(actLen*3))%(actLen*3)
 const act=floor(cycle/actLen)
 const p=(cycle%actLen)/actLen
 const amp=1+chaos*.26

 let dropKick=0
 let baulkTilt=0
 let baulkSpin=0
 let jibKick=0
 let crankSpin=u*.5
 let tinHop=0
 let tinSpin=0
 let beamBounce=sin(u*1.2)*.03
 let slamDust=0

 if(act===0){
  // Act 0: slow hoist up -> ratchet slip -> heavy drop-bounce -> lunch-tin flies!
  if(p<.30){
   dropKick=-.55*(p/.30)*amp
   crankSpin=u*1.2
  }else if(p<.46){
   const k=(p-.30)/.16
   dropKick=-.55*(1-k)*amp+sin(k*Math.PI)*.95*amp
   baulkTilt=sin(k*Math.PI)*.18*amp
   crankSpin=-k*Math.PI*6*amp
   if(k>.65)slamDust=sin((k-.65)/.35*Math.PI)
  }else if(p<.72){
   const k=(p-.46)/.26
   dropKick=abs(sin(k*Math.PI*2))*.22*amp*(1-k)
   tinHop=sin(k*Math.PI)*1.35*amp
   tinSpin=k*Math.PI*3.0
   beamBounce=sin(k*Math.PI*4)*.38*amp*(1-k*.5)
   slamDust=k<.22?sin(k/.22*Math.PI):0
  }else{
   const k=(p-.72)/.28
   beamBounce=sin(k*Math.PI*3)*.14*amp*(1-k)
  }
 }else if(act===1){
  // Act 1 (the twist!): baulk tips nose-down and spins a full dizzying weathervane circle!
  if(p<.18){
   const k=p/.18
   baulkTilt=k*.42*amp
   jibKick=k*.36*amp
  }else if(p<.68){
   const k=(p-.18)/.50
   baulkTilt=(.42+sin(k*Math.PI*4)*.08)*amp
   baulkSpin=k*Math.PI*2*(1+chaos*.35)
   jibKick=(.36+sin(k*Math.PI*2)*.26)*amp
   beamBounce=sin(k*Math.PI*6)*.22*amp
   crankSpin=-k*Math.PI*4
  }else{
   const k=(p-.68)/.32
   baulkTilt=(1-k)*.42*amp
   baulkSpin=Math.PI*2*(1+chaos*.35)
   jibKick=(1-k)*.36*amp
   tinHop=sin(k*Math.PI)*.48*amp
   tinSpin=k*Math.PI*1.5
  }
 }else{
  // Act 2: double yo-yo slip bouncing twice and launching lunch-tin high!
  if(p<.32){
   const k=p/.32
   dropKick=sin(k*Math.PI)*1.05*amp
   baulkTilt=sin(k*Math.PI*2)*.28*amp
   crankSpin=-k*Math.PI*8*amp
   tinHop=sin(k*Math.PI)*1.55*amp
   tinSpin=k*Math.PI*3.8
   beamBounce=sin(k*Math.PI*4)*.44*amp
   slamDust=k>.35&&k<.65?sin((k-.35)/.30*Math.PI):0
  }else if(p<.62){
   const k=(p-.32)/.30
   dropKick=sin(k*Math.PI)*.68*amp
   baulkTilt=-sin(k*Math.PI)*.24*amp
   crankSpin=-k*Math.PI*6*amp
   tinHop=sin(k*Math.PI)*.92*amp
   tinSpin=k*Math.PI*2.4
   beamBounce=sin(k*Math.PI*4)*.32*amp
   slamDust=k>.35&&k<.65?sin((k-.35)/.30*Math.PI):0
  }else{
   const k=(p-.62)/.38
   beamBounce=sin(k*Math.PI*3)*.18*amp*(1-k)
  }
 }

 return {
  act,
  phase:p,
  chaos,
  dropKick:max(-.65,min(1.25,dropKick)),
  baulkTilt,
  baulkSpin,
  jibKick,
  crankSpin,
  tinHop:max(0,tinHop),
  tinSpin,
  beamBounce,
  slamDust:max(0,min(1,slamDust))
 }
}

// Escalating Québécois reaction when a visitor kicks Gidéon's winch-brake wedge loose!
export function veuveHoistSabotage(level=1){
 const lv=max(1,min(3,Number.isFinite(level)?floor(level):1))
 if(lv===1){
  return {
   level:1,
   sound:'clang',
   flag:'veuve-sabotaged-hoist',
   line:'CLAC! Tu donnes un coup de botte dans le coin de frein. La manivelle vire de bord en fou pis la grosse poutre fait le yoyo! Gidéon crie: “Heille! Qui c’est qui a lâché mon frein?”'
  }
 }
 if(lv===2){
  return {
   level:2,
   sound:'bell',
   flag:'veuve-sabotaged-hoist',
   line:'Deuxième coup sur le tambour! La poutre de deux tonnes tourne comme un moulin à vent pis le seau à dîner de Philémon vole dans les copeaux: “Tabarouette, mon lunch!”'
  }
 }
 return {
  level:3,
  sound:'bell',
  flag:'veuve-sabotaged-hoist',
  line:'Trois fois sur le frein! Toute la cour tremble, la balance d’Eulalie claque toute seule pis Eulalie crie de son perron: “Gidéon! Ta maudite grue va finir par envoyer une poutre sur la 64!”'
 }
}

// Unpredictable 5-outcome weigh-scale interaction: ends differently every single time!
export function veuveWeighOutcome(count=1,ctx={}){
 const n=max(1,Number.isFinite(count)?floor(count):1)
 const idx=(n-1)%5
 if(idx===0){
  return {
   kind:'too-heavy',
   sound:'clang',
   rewardKeep:null,
   rewardGoods:null,
   flag:'veuve-weighed-load',
   line:ctx.isVehicle
    ?'KLONG! Le fléau frappe le taquet au fond! Eulalie écarquille les yeux: “Six mille livres? T’as-tu caché un poêle en fonte dans le coffre?”'
    :'KLONG! Le fléau tape le fond à quatre mille deux cents livres! Eulalie rit: “Ben voyons donc, t’as-tu des roches dans tes bottes?”'
  }
 }
 if(idx===1){
  return {
   kind:'featherweight',
   sound:'wood',
   rewardKeep:null,
   rewardGoods:null,
   flag:'veuve-weighed-load',
   line:'Le fléau bouge à peine, pis penche du mauvais bord. Eulalie secoue la tête: “Douze livres?! Mon chien pèse plus que toi. Reste pas au vent!”'
  }
 }
 if(idx===2){
  const firstPoise=!ctx.hasBrassPoise
  return {
   kind:'runaway-poise',
   sound:'bell',
   rewardKeep:firstPoise?'veuve-brass-poise':null,
   rewardGoods:firstPoise?{peg:2}:null,
   flag:'veuve-weighed-load',
   line:firstPoise
    ?'ZING! Le vieux poids en cuivre glisse au bout de la barre pis t’atterrit droit dans les mains! Eulalie rit: “Oupelaye! Garde-le pis deux chevilles, j’en ai un autre!”'
    :'ZING! Le poids de rechange repart encore au bout du rail! Eulalie le rattrape au vol: “Maudite balance graissée trop fort!”'
  }
 }
 if(idx===3){
  return {
   kind:'hen-sabotage',
   sound:'bell',
   rewardKeep:null,
   rewardGoods:null,
   flag:'veuve-weighed-load',
   line:'COT-COT! La poule rousse saute droit sur le bout du fléau pis ajoute trois cents livres! Eulalie agite son cahier: “Chousse, maudite bête, tu fausses mes comptes!”'
  }
 }
 return {
  kind:'first-class-pine',
  sound:'coin',
  rewardKeep:null,
  rewardGoods:null,
  flag:'veuve-weighed-load',
  line:'Le fléau s’arrête pile sur le trait! Philémon claque sa règle: “Classé pin blanc première qualité, sec au cœur! Passe au brasier pour ton étampe.”'
 }
}

// 3-outcome branding brazier interaction (awards Gidéon's backwards brand keepsake!)
export function veuveBrandOutcome(count=1,ctx={}){
 const n=max(1,Number.isFinite(count)?floor(count):1)
 const idx=(n-1)%3
 if(idx===0){
  return {
   kind:'crisp-vr',
   sound:'clang',
   rewardKeep:null,
   rewardGoods:null,
   flag:'veuve-branded-baulk',
   line:'PSSSSSH! Un beau V-R bien noir dans le pin blanc, pis ça sent la résine chaude. Philémon approuve: “Propre en titi!”'
  }
 }
 if(idx===1){
  const firstBrand=!ctx.hasCrookedBrand
  return {
   kind:'upside-down',
   sound:'wood',
   rewardKeep:firstBrand?'veuve-crooked-brand':null,
   rewardGoods:null,
   flag:'veuve-branded-baulk',
   line:firstBrand
    ?'Oupelaye! Tu viens d’étamper R-V à l’envers! Philémon soupire pis Gidéon te tend le vieux fer en riant: “Tiens, garde-le, t’es pire que moi mardi!”'
    :'Encore un beau R-V à l’envers! Philémon lève les yeux au ciel: “À deux, vous allez ruiner la Couronne.”'
  }
 }
 return {
  kind:'sap-flare',
  sound:'fire',
  rewardKeep:null,
  rewardGoods:!ctx.gotSmokePot?{smokepot:1}:null,
  flag:'veuve-branded-baulk',
  line:!ctx.gotSmokePot
   ?'WHOOSH! Une poche de gomme de pin s’enflamme pis envoie un panache bleu sur la cour! Gidéon te passe un pot de boucane: “Garde ça, t’as le tour!”'
   :'WHOOSH! Un autre jet de résine! Eulalie tousse sur son perron: “Gidéon, garde ta boucane chez vous!”'
 }
}

export const veuveScalingYard={
 id:VEUVE_YARD_ID,size:'cluster',kind:'Crown timber-scaling yard & culler’s shanty',on:'road',
 name:'Veuve Scaling Yard',x:VEUVE_YARD_X,z:VEUVE_YARD_Z,yaw:0,r:44,view:420,
 text:'A bright whitewashed Crown scaling yard beside Highway 64 where Gidéon’s slipping boom-crane bounces a two-ton waney-pine baulk over Philémon’s lunch-tin, Eulalie’s weigh-scale spits its brass poise, a cupola-topped Culler’s Shanty faces a sliding-door hoist shed, and an upright broadaxe-crowned pine totem greets the road.',
 sight:[
  [12,-2,15],[-1,-1,14],[-11,-4,12],[-9,10,12],[3,-5,12],[2,14,11]
 ],
 buildings:[
  {id:'cullers-shanty',type:'store',custom:'veuve-cullers-shanty',x:-11.5,z:-4.2,a:1.57,name:'Bureau du Trieur',paint:0xd8d2c2,seed:501,open:true},
  {id:'scale-house',type:'smithy',custom:'veuve-scale-house',x:-9.5,z:9.8,a:1.48,name:'Halle aux Poutres',paint:0xcfc8b8,seed:502,open:true},
  {id:'teamster-cabin',type:'cabin',x:2.5,z:14.5,a:3.05,name:'Teamsters’ Rest Cabin',paint:0x665a4e,seed:503},
  {id:'privy',type:'privy',x:-17.0,z:13.5,a:1.57,name:'Scaling-Yard Privy',paint:0x59534b,seed:504}
 ],
 props:[
  {id:'veuve-hoist-yard',type:'sawhorse',custom:'veuve-scaling-hoist',x:0,z:0,a:0,fixed:true},
  {id:'yard-cart',type:'cart',x:6.2,z:7.6,a:-.42},
  {id:'yard-woodpile',type:'woodpile',x:-12.8,z:2.8,a:.12},
  {id:'yard-bench',type:'bench',x:-6.8,z:-1.6,a:1.57},
  {id:'road-lantern',type:'lantern',x:10.6,z:-6.2,a:0},
  {id:'yard-lantern',type:'lantern',x:-5.6,z:3.8,a:0}
 ],
 paths:[
  [14.8,-1.5,9.5,-1.5,3.4],
  [9.5,-1.5,-7.2,-4.0,2.8],
  [9.5,-1.5,-5.8,9.2,2.6],
  [9.5,-1.5,2.5,10.5,2.4],
  [14.8,-7.8,9.5,-1.5,2.4]
 ],
 beasts:[
  {kind:'horse',x:7.4,z:11.6,n:1,a:-.85},
  {kind:'dog',x:-6.2,z:-6.4,n:1},
  {kind:'hen',x:-14.5,z:8.2,n:3}
 ],
 doings:[
  {id:'kick-hoist-brake',do:'veuve-gag',x:-1.5,z:1.6,reach:3.8,sound:'clang',shared:true,flag:'veuve-sabotaged-hoist',
   label:'Kick the wooden brake-wedge loose on Gidéon’s boom-crane winch',
   lines:[
    'CLAC! The winch crank spins backward, the two-ton pine baulk yo-yos over the rollway, and Philémon’s red lunch-tin takes flight!'
   ]},
  {id:'brand-waney-baulk',do:'veuve-brand',x:3.2,z:-5.4,reach:3.4,sound:'clang',shared:true,flag:'veuve-branded-baulk',
   label:'Pull a glowing V-R branding iron from the brazier to stamp a pine baulk',
   lines:[
    'PSSSSSH! Sweet blue pine smoke curls up from the hot iron brand. Philémon nods: “Propre en titi!”'
   ],
   evening:'Orange sparks hop off the brazier while the fresh brand glows dull cherry in the grain.'},
  {id:'weigh-road-load',do:'veuve-weigh',x:11.8,z:-1.5,reach:5.6,sound:'bell',shared:true,flag:'veuve-weighed-load',
   label:'Step onto Eulalie’s Highway 64 weigh-scale and see what the beam reads',
   lines:[
    'The brass poise slides down the notched beam with a loud clack while Eulalie peers over her ledger.'
   ],
   evening:'The brass weigh-beam glints warm under the roadside lantern.'},
  {id:'take-cullers-rule',do:'take',x:-7.6,z:-4.2,reach:3.4,keep:'veuve-cullers-rule',flag:'veuve-took-rule',
   label:'Pocket a spare brass-hinged Quebec scaling rule off the shanty porch',
   lines:[
    'You fold a three-foot brass-hinged scaling rule stamped VEUVE CROWN CULLER. Philémon grins: “Mesure le petit bout, jamais le gros!”'
   ],
   again:['Only blue chalk sticks and oak calipers remain on Philémon’s rail.']}
 ],
 finds:[
  {id:'shanty-chalk-box',x:-8.4,z:-2.6,y:.9,label:'Check the tin chalk-box by the Culler’s Shanty door',text:'A bottle of Crown ledger ink, beacon oil, and two seasoned oak pins.',give:{ink:1,oil:1,peg:2}},
  {id:'scale-house-bin',x:-6.4,z:9.4,y:.8,label:'Open the oiled oak gear-box by the sliding barn doors',text:'A steel billet, a splitting wedge, and a jar of dark winch grease.',give:{bar:1,wedge:1,grease:1}},
  {id:'weigh-bench-bag',x:10.4,z:1.4,y:.7,label:'Inspect the waxed leather tool-satchel by the weigh-scale',text:'Tanned leather, a bundle of scaling tools, and a tin of spruce gum.',give:{leather:1,tools:1,gum:1}}
 ],
 people:[
  {id:'philemon',name:'Philémon Bédard',sex:'m',age:58,craft:'Crown timber culler',
   looks:'chalk-dusted navy jacket, brass scaling rule in hand, steel spectacles, dry grin',temper:'brisk',
   day:[[6,'cullers-shanty','squares the morning Crown timber ledger'],[10,[6.9,-1.4],'tallies squared waney-pine baulks on the rollway'],[14,[-5.4,-3.8],'tallies Quebec export pine grades on the porch'],[19,'cullers-shanty','inks the evening board-foot returns by lamp']],
   lines:{
    hello:[
     'Tasse-toi d’en dessous de la grue, mon ami! La dent à Gidéon glisse encore à matin.',
     'Monte sur la balance à Eulalie si t’as le courage. Des fois ça te pèse deux tonnes!',
     'Prends une règle en cuivre sur le balcon. Mesure le petit bout, jamais le gros!'
    ],
    again:[
     'BOUM! Encore une poutre échappée! Mon seau à dîner vient de revoler dans les copeaux.',
     'Va donc étamper un billot au brasier. Ça sent le pin chaud, c’est pas mêlant.'
    ],
    evening:['Je laisse la lampe du bureau allumée jusqu’à neuf heures pour les charretiers pressés.'],
    rain:['Sous la pluie je cogne chaque bout deux fois. L’eau cache le bois pourri!'],
    winter:['En janvier les traîneaux font la file jusqu’au fossé. Faque lâche pas la règle!'],
    known:['Solide ta cheville, mon gars! La grue claque droit astheure.'],
    trouble:['Heille, touche pas à mes poutres classées! Un coup de travers pis c’est du rebut.'],
    about:[
     'Eulalie a un œil de lynx sur sa balance, sauf quand sa poule rousse embarque dessus!',
     'Gidéon jure que son frein tient ben. Faque pourquoi mon lunch vole dans les airs?'
    ]
   }},
  {id:'eulalie',name:'Eulalie Tremblay',sex:'f',age:46,craft:'weigh-scale clerk & tally-keeper',
   looks:'slate wool shawl over cream blouse, ink-holster at her waist, brass ledger clasp',temper:'warm',
   day:[[6,[10.2,-2.2],'tallies early Highway 64 timber wagons at the weigh-scale'],[10,[9.8,-4.2],'tallies teamster weigh-slips beside Highway 64'],[14,[-7.2,-6.0],'tallies Crown shipping bills by the shanty porch'],[19,'cullers-shanty','files the evening Highway 64 weigh tickets by lamp']],
   lines:{
    hello:[
     'Embarque sur la balance, mon ami! On va voir si tu passes les ponceaux de la 64.',
     'Fais attention au poids en cuivre: quand ça coince, y part comme une balle de fusil!',
     'Le brasier est rouge vif devant la grue. Touche pas aux fers par le mauvais bout!'
    ],
    again:[
     'Dix-neuf voitures pesées avant midi, pis une poule qui veut absolument monter sur le fléau!',
     'T’as-tu entendu la grue cogner? Chaque fois que Gidéon échappe une poutre, ma balance saute!'
    ],
    evening:['J’allume le fanal de la balance à la brunante. Personne n’a envie de tomber dans le fossé!'],
    rain:['Par temps mouillé la boucane du brasier reste basse. Ça sent le camp d’automne!'],
    winter:['En février faut bourrer la balance de copeaux secs, sinon tout gèle raide.'],
    known:['Merci pour le coup de main sur le treuil! Les charretiers perdent plus vingt minutes ici.'],
    trouble:['Bas les pattes devant mon grand livre! Jouer avec une balance publique, c’est l’amende.'],
    about:[
     'Philémon entend un cœur pourri juste en tapant le billot avec sa règle. Impressionnant!',
     'Gidéon est bon à la hache, mais son maudit frein de grue va réveiller les morts.'
    ]
   }},
  {id:'gideon',name:'Gidéon Desjardins',sex:'m',age:41,craft:'boom-crane hoistman & broadaxe hewer',
   looks:'stitched leather winch-gloves, rolled flannel sleeves, broadaxe in hand, pale pine chips',temper:'dry',
   day:[[6,[1.8,-5.2],'chops waney flats along a white-pine baulk'],[10,[-2.2,2.2],'hammers the iron boom-crane winch pawl'],[14,[-5.2,8.6],'chops fresh oak skids outside the scale house'],[19,[2.2,-5.6],'banks the glowing branding-iron brazier at dusk']],
   lines:{
    hello:[
     'Touche pas au coin de frein sur mon treuil! Un coup de pied pis la poutre fait le yoyo.',
     'Envoye un coup d’œil au brasier si tu veux essayer les fers. Mets-les juste à l’endroit!',
     'Si t’as une barre de fer pis de la graisse, mon cliquet claque tout croche depuis hier.'
    ],
    again:[
     'Oupelaye, le cliquet a encore sauté! Philémon va encore crier après son seau à dîner.',
     'Pogne un fer rouge dans le brasier, astheure! Mais mets pas le V-R à l’envers comme moi mardi.'
    ],
    evening:['Je garde un lit de braises rouges jusqu’à neuf heures. Ça chauffe les mains pis ça sent bon.'],
    rain:['Le mélèze mouillé mord deux fois mieux dans le frein. Sauf quand quelqu’un le graisse!'],
    winter:['En janvier on équarrit droit dans le bois gelé. C’est là que la hache chante.'],
    known:['Doux comme de la soie astheure! Arrête au brasier quand tu repasses sur la 64.'],
    trouble:['Recule de ma manivelle, toi! Deux tonnes de pin qui tombent, ça fait pas rire pantoute.'],
    about:[
     'Philémon a l’œil plus droit que la moitié des arpenteurs de Sudbury.',
     'Eulalie tient la balance la plus propre pis le poêle le plus chaud de toute la route 64.'
    ]
   }}
 ],
 jobs:[
  {id:'veuve-scaling-yard.hoist-chain',giver:'gideon',title:'Forged Pawl for the Veuve Boom-Crane',kind:'build',
   offer:'Mon cliquet de grue a mangé ses dents hier. Apporte-moi une barre de fer pis aide-moi à graisser une cheville neuve sur le treuil. Je te paie en bons outils, deux coins à fendre, trois chevilles de chêne pis de la graisse à câble.',
   ask:'Help Gidéon re-pin the Veuve boom-crane winch pawl',
   steps:[
    {do:'bring',good:'bar',n:1,to:'veuve-scaling-yard.gideon',
     text:'Gidéon fait sonner la barre sur le mât: “Bon fer! Rejoins-moi au treuil avec la graisse.”',
     log:'Brought a steel billet to Gidéon Desjardins at Veuve.'},
    {do:'mend',good:{grease:1},at:'veuve-scaling-yard',x:-1.5,z:1.6,label:'Grease and pin the iron ratchet-pawl onto Gidéon’s winch',
     text:'Tu bourres la graisse dans les dents pis tu chasses la cheville d’acier. Le cliquet mord sec et net.',
     log:'Re-pinned and greased Gidéon’s boom-crane winch at Veuve.'}
   ],
   reward:{tools:1,wedge:2,peg:3,grease:2},after:'Un treuil qui mord droit. Le lunch à Philémon est en sécurité pour la semaine!'}
 ]
}
