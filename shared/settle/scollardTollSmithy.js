// Scollard Corduroy Toll-Gate & Mail Smithy ("Barrière et Forge de Scollard")
// Empty Highway 64 South-Mid stretch at (-31858, 9632), road centerline running
// east-west at local z = -15.5 m (edges -18.0 m to -13.0 m):
// working timber counterweight toll-bar spanning split-cedar corduroy planks,
// interactive toll-gate decisions (on foot, by horse, by motor, with a friend,
// refusing/bluffing as Parish Doctor or Royal Mail, or sneaking around the gate
// through Armel's mud-trapped north cedar ditch), wide open-fronted brick &
// granite Mail Smithy with huge tapered chimney, soot roof, live burning(blaze)
// forge fire & leather bellows, steep-hipped turnpike Toll-House with canted
// 3-sided bay window, asymmetric catslide Mail-Cutter Shed, and 3 voiced
// Franco-Ontarian residents.

export const SCOLLARD_ID='scollard-toll-smithy'
export const SCOLLARD_X=-31858
export const SCOLLARD_Z=9632

const {sin,max,min}=Math

// Deterministic state for the Highway 64 counterweight toll-bar, forge bellows,
// and glowing sleigh-runner forge flare across client and server.
export function scollardTollState(time=0,gateOpen=0,forgeBoost=0){
 const t=Number.isFinite(time)?time:0
 const g=max(0,min(1,gateOpen||0))
 const f=max(0,min(1,forgeBoost||0))
 // Smooth natural gate elevation (0 = resting horizontal across Hwy 64, 1 = raised 48 deg)
 // plus gentle breeze sway when lowered or slight rebound when lifted.
 const barAngle=g*.84+sin(t*1.15)*.012*(1-g*.6)
 // Double-chamber leather forge bellows pumping steadily, faster when player pumps.
 const bellowsRate=1.35+f*1.45
 const bellows=.5+.5*sin(t*bellowsRate)
 // Forge coal glow and iron runner heat intensity
 const forgeHeat=min(1,.58+bellows*.24+f*.32)
 return {barAngle,bellows,forgeHeat,gateOpen:g,forgeBoost:f}
}

// Deterministic Highway 64 corduroy toll-gate decision & comedy resolver.
// Handles every arrival mode: on foot, horse at a walk, horse at a gallop,
// motor-car, arriving with a friend, returning the 10th time (regular pass),
// refusing to pay / bluffing as Parish Doctor or Royal Mail, and sneaking
// around the north end of the gate through Armel's mud-trapped cedar ditch
// (with a cheeky first-time 2-crown mud-find reward!).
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
 const hasPass=!!(ctx.hasMailShoe||ctx.isKnown||ctx.isRegular)

 // 1. Walking around the north end of the gate through Armel's mud-trapped cedar ditch!
 //    Cheeky small reward on first attempt: 2 lost silver crowns fished out of the muck!
 if(m==='walk-around'||m==='duck-around'||m==='bypass'){
  const firstTime=!ctx.alreadyCaughtInDitch
  return {
   kind:'walk-around',
   cost:0,
   paid:0,
   rewardGold:firstTime?2:0,
   barOpens:false,
   muddyBoots:true,
   sound:'bell',
   flag:'scollard-ditch-caught',
   line:firstTime
    ?'SPLORCH! Ta botte droite cale jusqu’à la cheville dans la boue noire du fossé nord, et la vieille cloche à vache cachée par Armel dans les aulnes sonne à toute volée! En tirant ton pied de la glaise, tes doigts accrochent deux couronnes d’argent perdues par le dernier fin renard. Célina se penche à sa fenêtre en baie en riant: “Garde-les, mon malin! Tu les auras gagnées à sécher tes bas chez Gaston!”'
    :'SPLORCH! Encore pris dans le fossé à Armel, et la cloche à vache repart de plus belle! Célina rit depuis sa fenêtre en baie: “Les deux couronnes dans la boue, c’était juste pour la première fois, mon fin renard! Viens rincer ta botte au bac de Gaston.”'
  }
 }

 // 2. Refusing to pay / bluffing as the Parish Doctor or Royal Mail courier!
 if(m==='refuse'||m==='bluff'||m==='dodge'){
  if(hasPass){
   return {
    kind:'royal-mail-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'Célina lorgne ton fer estampillé Scollard R.M. et éclate de rire: “Hé, le courrier de la Malle Royale! Fallait montrer le fer tout de suite! Allez, la barrière lève franc, et salue le maître de poste à Noelville.”'
   }
  }
  return {
   kind:'bluff-caught',
   cost:0,
   paid:0,
   rewardGold:0,
   barOpens:false,
   muddyBoots:false,
   sound:'bell',
   flag:'scollard-bluff-caught',
   line:'Célina laisse retomber la cheville de chêne et sonne sa grosse cloche en cuivre jusqu’à Noelville: “Docteur de la paroisse? Courrier du Roi? Ben voyons donc! Le docteur Charette a une barbe grise pis sent l’huile de camphre, et toi tu sens la fumée de feu de camp! La barrière reste barrée tant que tu paies pas, ou va donner un coup de soufflet à Gaston!”'
  }
 }

 // 3. Coming back the 10th time: permanent copper season pass from Célina!
 if(crossings>=10&&!ctx.isRegular){
  return {
   kind:'tenth-regular',
   cost:0,
   paid:0,
   rewardGold:0,
   barOpens:true,
   muddyBoots:false,
   sound:'bell',
   flag:'scollard-regular-pass',
   line:'Célina feuillette son grand livre en éclatant de rire: “Dix fois sur mon bois rond! Tu connais déjà chaque bille de cèdre par son petit nom! Tiens, je t’inscris sur la passe de saison en cuivre: la barrière de Scollard lève franc pour toi désormais, même si tu arrives en carrosse!”'
  }
 }

 // 4. Riding through at a full gallop on horseback: 2-crown speeding fine!
 if(isGallop){
  if(hasPass){
   return {
    kind:'horse-gallop-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'Célina agite son tablier devant la baie vitrée en criant: “Doucement, courrier pressé! Passe franc avec ta marque de la forge, mais serre les rênes sur mes billes mouillées ou tu vas perdre un fer!”'
   }
  }
  const fee=2
  if(gold<fee){
   return {
    kind:'horse-gallop-short',
    cost:fee,
    paid:0,
    rewardGold:0,
    barOpens:false,
    muddyBoots:false,
    sound:'bell',
    flag:null,
    line:'“Holà, le cavalier fou! Tu fonces au galop sur mon bois rond sans même deux couronnes pour l’amende? Arrête ta bête au pas tout de suite, la perche reste baissée!”'
   }
  }
  return {
   kind:'horse-gallop',
   cost:fee,
   paid:fee,
   rewardGold:0,
   barOpens:true,
   muddyBoots:false,
   sound:'bell',
   flag:'scollard-raised-toll-bar',
   line:'“Holà, le cavalier fou! Au galop sur mes billes mouillées? Deux couronnes d’amende pour le vacarme, pis serre les rênes avant le ponceau, ou ton cheval va envoyer ses quatre fers dans le fossé à Armel!”'
  }
 }

 // 5. Arriving by motor-car (3 crowns solo, 2 crowns with a friend to push!)
 if(isMotor){
  if(hasPass){
   return {
    kind:'motor-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'Célina plisse les yeux devant ton radiateur qui fume: “Un moteur sur mon bois rond! Normalement c’est trois couronnes, mais comme tu as ta passe de Scollard, je lève la perche gratis. Roule au pas, hein, ou tu fais pondre mes poules de travers!”'
   }
  }
  const fee=hasFriend?2:3
  if(gold<fee){
   return {
    kind:'motor-short',
    cost:fee,
    paid:0,
    rewardGold:0,
    barOpens:false,
    muddyBoots:false,
    sound:'bell',
    flag:null,
    line:`Tu conduis une machine à essence et tu n’as même pas ${fee} couronnes pour la barrière? Coupe le moteur, mon monsieur! Ici, les chevaux passent avant les tuyaux qui fument.`
   }
  }
  return {
   kind:hasFriend?'motor-friend':'motor',
   cost:fee,
   paid:fee,
   rewardGold:0,
   barOpens:true,
   muddyBoots:false,
   sound:'coin',
   flag:'scollard-raised-toll-bar',
   line:hasFriend
    ?'“Deux dans un moteur! Bon, je coupe le tarif à deux couronnes, parce qu’au moins tu as amené un ami pour pousser quand ça va caler sur mes billes de cèdre. Et pas de klaxon devant les poules!”'
    :'“Un moteur sur mon beau bois rond? Mon doux Seigneur! Trois couronnes, payées d’avance, pis pas un mille à l’heure de plus que mon chien! Tes pneus en caoutchouc arrachent toute la cendre entre mes billes, et ton klaxon fait pondre mes poules de travers.”'
  }
 }

 // 6. Arriving by horse, buggy, or carriage at a walk (1 crown, friend rides free!)
 if(isHorse){
  if(hasPass){
   return {
    kind:'horse-pass',
    cost:0,
    paid:0,
    rewardGold:0,
    barOpens:true,
    muddyBoots:false,
    sound:'bell',
    flag:'scollard-raised-toll-bar',
    line:'Célina reconnaît ta marque de Scollard et tire aussitôt la corde de chanvre: “Compte de la maison! Passe franc avec ta bête, mon ami, la route de Monetville est belle devant toi.”'
   }
  }
  const fee=1
  if(gold<fee){
   return {
    kind:'horse-short',
    cost:fee,
    paid:0,
    rewardGold:0,
    barOpens:false,
    muddyBoots:false,
    sound:'wood',
    flag:null,
    line:'“Pas un seul sou dans les poches pour le péage du cheval? Ben mon cher, la barrière reste couchée! Va aider Gaston à souffler son feu de forge, ou laisse-moi ton chapeau en gage jusqu’à mardi.”'
   }
  }
  return {
   kind:hasFriend?'horse-friend':'horse',
   cost:fee,
   paid:fee,
   rewardGold:0,
   barOpens:true,
   muddyBoots:false,
   sound:'coin',
   flag:'scollard-raised-toll-bar',
   line:hasFriend
    ?'“Ah, vous êtes deux sur la route! Alors un sou pour le cheval, et rien du tout pour ton compagnon, à condition que c’est pas lui qui tient les rênes. Deux têtes sur du bois rond, ça jase trop et ça finit dans le fossé!”'
    :'“Un cheval sur le bois rond, c’est un sou pour les billes, s’il vous plaît! Merci bien. Et écoute ce petit cliquetis sur le cèdre: ton fer d’avant-gauche branle déjà. Passe chez Gaston avant le ruisseau, ou ta bête rentre nu-pieds.”'
  }
 }

 // 7. Arriving on foot (solo or with a friend: always free, warm Franco-Ontarian banter!)
 return {
  kind:hasFriend?'foot-friend':'foot',
  cost:0,
  paid:0,
  rewardGold:0,
  barOpens:true,
  muddyBoots:false,
  sound:'bell',
  flag:'scollard-raised-toll-bar',
  line:hasFriend
   ?'“À pied et en bonne compagnie? Mais passez donc, mes amis! Deux paires de bottes n’usent pas mon bois rond. Parlez juste pas si fort près du fossé: Armel dort l’oreille collée sur ses billes de cèdre.”'
   :'“À pied? Mais passe donc, mon ami! Deux bottes n’usent pas mes billes de cèdre. Célina tire la corde du contrepoids et la grande perche rouge et crème monte vers le ciel. Si tu portes un gros sac, tu dois seulement une bonne blague à Gaston devant sa forge.”'
 }
}
export const scollardTollSmithy={
 id:SCOLLARD_ID,size:'cluster',kind:'Corduroy toll-gate & Royal Mail smithy',on:'road',
 name:'Scollard Toll-Smithy',x:SCOLLARD_X,z:SCOLLARD_Z,yaw:0,r:44,view:420,
 text:'A timber counterweight toll-gate spanning fifty-four split-cedar corduroy logs on Highway 64, flanked by a wide open-fronted Royal Mail smithy with a towering soot-streaked chimney, a steep-hipped turnpike toll-house with a canted bay window watching both lanes, and Armel’s mud-trapped north ditch waiting for anyone clever enough to walk round the bar.',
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
   label:'Settle the Highway 64 corduroy toll and raise the counterweight bar',
   lines:[
    'Célina checks your boots, your mount, or your motor before pulling the braided hemp counterweight rope. The granite ballast box drops with a solid thump, swinging the red-and-cream tamarack bar high over Highway 64. Gate lifts {all}.'
   ],
   evening:'The hanging brass signal lantern arcs upward in a warm amber curve as the striped toll-bar rises clear of the evening road.',
   rain:'Rainwater beads off the painted tamarack pole and darkens the split-cedar corduroy planks underfoot.'},
  {id:'bluff-toll-gate',do:'toll',mode:'bluff',x:4.4,z:-5.8,reach:5.0,sound:'bell',shared:true,flag:'scollard-bluff-caught',
   label:'Try passing without paying by claiming to be the Parish Doctor or Royal Mail',
   lines:[
    'Célina drops the oak latch-pin and rings her brass bell loud enough to wake Noelville. “Docteur de la paroisse? Ben voyons donc! Paye ton péage, ou va aider Gaston à souffler sa forge!”'
   ]},
  {id:'duck-around-gate',do:'toll',mode:'walk-around',x:-2.0,z:-20.6,reach:4.2,sound:'bell',shared:true,flag:'scollard-ditch-caught',
   label:'Try sneaking around the north end of the toll-gate through the cedar ditch',
   lines:[
    'SPLORCH! Your boot sinks ankle-deep into cold corduroy muck while Armel’s hidden cowbell clangs in the alders and Célina laughs from her bay window: “Attrapé, le fin renard!”'
   ]},
  {id:'pump-mail-forge',do:'work',x:-7.5,z:1.2,reach:3.6,sound:'clang',shared:true,flag:'scollard-pumped-forge',
   label:'Work Gaston’s leather forge bellows to flare the mail-smithy coals',
   lines:[
    'You lean smoothly onto the ash bellows handle. The double-chamber hide lung breathes a steady draught straight through the brick tuyere until the coke bed roars bright amber-white.',
    'Gaston lifts a glowing steel sleigh-runner off the hearth and rings three fast blows on his horned anvil, grinning: “C’est ça, mon ami! Souffle encore un peu!” Forge heats {all}.'
   ],
   evening:'A sudden orange blast pours out of the wide open smithy front, turning the cinder yard and rainwater puddles copper-bright in the dusk.'},
  {id:'take-mail-shoe',do:'take',x:-10.2,z:-3.2,reach:3.4,keep:'scollard-mail-horseshoe',flag:'scollard-took-shoe',
   label:'Pocket a hand-stamped Royal Mail horseshoe from Gaston’s cooling rack',
   lines:[
    'You lift a neat half-pound winter horseshoe off the cedar peg beside the wide smithy front, stamped SCOLLARD R.M. along the toe with brass-headed frost calks.',
    'Gaston winks through a cloud of forge smoke: “Montre ça à Célina devant sa barrière, pis tu passes comme courrier du Roi!”'
   ],
   again:['Only unfinished iron freight-shoes and cooling sleigh-runner straps hang along Gaston’s cedar wall rack.']},
  {id:'read-toll-board',do:'read',x:9.2,z:-12.2,reach:5.0,
   label:'Read the Scollard Corduroy Toll-Gate tariff & Royal Mail schedule',
   read:()=>[
    'Barrière et Forge de Scollard · Highway 64 Corduroy Toll-Gate',
    'À pied: Gratis · Cheval: 1 couronne (compagnon gratis s’il ne tient pas les rênes) · Moteur: 3 couronnes (2 si un ami pousse) · Malle Royale et Docteur de la paroisse: Franc. Attention au fossé nord pour les malins qui contournent la barrière!'
   ],
   lines:['Painted on weathered cedar boards: on foot passes free, horses one crown, motors three crowns for chewing up the cinders, and a pointed postscript warning ditch-sneakers about Armel’s mud trap.']}
 ],
 finds:[
  {id:'smithy-oil-can',x:-5.4,z:-2.2,y:.9,label:'Check the brass spout oiler on Gaston’s cooling bench',text:'Three silver coins, a bottle of tempering oil, and a tin of axle grease.',give:{gold:3,oil:1,grease:1}},
  {id:'toll-satchel',x:6.2,z:-2.8,y:.8,label:'Inspect the waxed mail-pouch beside the toll-house steps',text:'Two warm bannocks and a cold bottle of spruce beer packed for the noon mail-driver.',give:{bannock:2,sprucebeer:1}},
  {id:'cutter-toolbox',x:7.8,z:11.6,y:.8,label:'Open the iron-bound tool chest in the Mail-Cutter Shed',text:'A forged iron bar and a jar of dark wheel-hub grease.',give:{bar:1,grease:1}}
 ],
 people:[
  {id:'gaston',name:'Gaston Deschamps',sex:'m',age:54,craft:'Royal Mail blacksmith',
   looks:'scorched heavy leather forge apron, soot-streaked wool sleeves rolled past muscular forearms, forged tongs at his hip, bright soot-rimmed grin',temper:'hearty',
   day:[[6,[-7.5,0.6],'hammers hot iron sleigh-runners at the smithy anvil'],[10,[-4.6,-5.8],'hammers loose wagon-tire bolts in the cinder yard'],[14,[-7.8,1.8],'hammers glowing frost calks beside the coal forge'],[19,[-6.4,-2.4],'banks the glowing mail-smithy coals for dusk']],
   lines:{
    hello:[
     'Holà, mon ami! Attention aux flaques de cendre devant la forge! We just drew a twelve-foot steel runner off the coal bed and she is still singing hot.',
     'Chaque hiver, les traîneaux de la Malle Royale entre Noelville et la rivière des Français portent du fer de Scollard. Corduroy logs chew cheap steel alive before January is out.',
     'Prends donc la grande poignée du soufflet sous l’auvent noir si tu veux entendre le feu gronder, ou décroche un de mes fers estampillés Scollard R.M. sur le mur dehors.'
    ],
    again:[
     'Il n’y a rien qui sente meilleur le matin qu’un bon feu de charbon, le fer chaud et le cèdre mouillé.',
     'Tu entends la cloche à Célina? Encore un chariot de fret qui vient de cogner sur le bois rond, ou un fin renard pris dans le fossé d’Armel.'
    ],
    evening:['Je garde les braises rouges jusqu’à neuf heures le soir, pour que les courriers de la malle voient la grande bouche orange de la forge à un demi-mille sur la route soixante-quatre.'],
    rain:['La pluie remplit mon bac à trempe sans que j’aie à charrier un seul seau du fossé. Recule juste un peu quand le fer rouge plonge dans l’eau froide!'],
    winter:['L’hiver, c’est notre gros temps. Quand la neige colle trois pieds d’épais sur le bois rond, chaque traîneau royal veut ses patins d’acier avant le petit jour.'],
    known:['Belle main sûre au marteau, mon gars! Ce patin-là va glisser droit sur dix milles de neige durcie sans accrocher une seule écharde.'],
    trouble:['Pose ce fer-là tout de suite avant de renverser mon bac à trempe! Les braises chaudes et les têtes chaudes ne vont pas ensemble dans une forge.'],
    about:[
     'Célina Robillard tient le grand livre de la barrière de Scollard depuis dix-neuf ans sans jamais perdre un sac postal ni un seul sou noir.',
     'Armel Savard fend une bille de cèdre de douze pieds si droite qu’on pourrait poser un niveau de charpentier en travers de la route.'
    ]
   }},
  {id:'celina',name:'Célina Robillard',sex:'f',age:48,craft:'corduroy toll-keeper & postmistress',
   looks:'tidy navy serge coat, brass gate-whistle on a braided cord, waxed leather toll-satchel, crisp ink-stained fingers and quick observant eyes',temper:'brisk',
   day:[[6,'toll-house','squares the morning Highway 64 toll ledger'],[10,[-0.4,-11.2],'tallies Highway 64 corduroy toll chits'],[14,[6.2,-4.6],'tallies Royal Mail pouch seals beside the bay window'],[19,'toll-house','inks the evening toll receipts by lamp']],
   lines:{
    hello:[
     'Halte-là sur la route soixante-quatre! À pied c’est gratuit, un cheval paie un sou, un moteur trois couronnes parce que ses pneus mangent mes billes, et la Malle Royale passe franc au son de ma cloche.',
     'Si tu essaies de te faufiler par le fossé nord sans payer, je te préviens: Armel y a caché une vieille cloche à vache pis deux pieds de boue noire pour les fins renards!',
     'Chaque sou ramassé à ma fenêtre en baie paie les billes de cèdre d’Armel et les ponceaux du chemin, pour que la boue d’avril n’avale plus le courrier.'
    ],
    again:[
     'Quatorze chariots de fret, deux bogheis, un moteur qui toussait comme un vieux poêle et le courrier du matin avant midi. Bonne journée sur le chemin du sud.',
     'Arrête chez Gaston sous son grand auvent noir si ton cheval a perdu un fer sur le bois rond à l’ouest d’ici.'
    ],
    evening:['À la brunante, j’allume le fanal en cuivre au bout de la barrière et ma lampe dans la baie vitrée, pour que personne n’embroche le poteau dans le noir.'],
    rain:['C’est à cause de la pluie qu’on a posé du bois rond en travers de cette savane. Sans les billes de cèdre, les chariots calaient jusqu’aux essieux.'],
    winter:['En hiver je lève la grande perche bien haut jusqu’au dégel, et la maison de barrière devient un abri chaud autour du poêle pour les courriers gelés.'],
    known:['Toujours contente de voir un ami du chemin du sud! La barrière lève gratis pour quiconque a donné un coup de main à Gaston sur le traîneau de la malle.'],
    trouble:['Bas les pattes devant ma caisse de péage et les sacs du Roi! Toucher au courrier de la Malle Royale, c’est le magistrat du comté avant demain matin.'],
    about:[
     'Gaston Deschamps a forgé chaque penture de ma barrière à contrepoids dans de vieux cercles de roues de locomotive.',
     'Armel Savard reconnaît chaque poche de glaise molle sur six milles de route juste au bruit sourd de son talon de botte.'
    ]
   }},
  {id:'armel',name:'Armel Savard',sex:'m',age:39,craft:'corduroy road-mender & wheelwright',
   looks:'mud-spattered lace-up logger boots, grey wool vest over flannel, broadaxe tucked cleanly in hand, cedar shavings dusting his cap',temper:'dry',
   day:[[6,[4.2,-11.4],'chops fresh split-cedar corduroy poles beside the road'],[10,[-8.6,-10.8],'hammers oak spikes into loose corduroy road planks'],[14,[6.6,9.2],'checks the iron-shod mail-cutter runners in the shed'],[19,[2.4,-7.2],'checks the roadside culvert lanterns at dusk']],
   lines:{
    hello:[
     'Fais attention où tu poses le pied sur l’écorce mouillée! On a couché cinquante-quatre demi-billes de cèdre côte à côte sur cette boue noire pour que les lourds chariots roulent au sec.',
     'Le monde se plaint que le bois rond brasse les côtes, jusqu’au jour où ils voient une équipe de fret calée jusqu’au ventre dans la glaise pure. Le cèdre tient vingt étés dans l’eau.',
     'Jette un œil sous la remise en appentis au sud de la cour: notre traîneau vert de la Malle Royale attend ses nouveaux patins d’acier sur les blocs de chêne.'
    ],
    again:[
     'Fends le cèdre bien droit, couche le plat sur le dessus, et bourre la cendre noire de la forge à Gaston entre les joints. Meilleur chemin du Nipissing.',
     'Et touche pas à mon petit fil de fer dans le fossé nord, hein! C’est la sonnette de Célina pour ceux qui veulent contourner la barrière sans payer.'
    ],
    evening:['À la brune je fais le tour des joints de cèdre avec mon fanal pour voir si un cercle de fer n’a pas soulevé une cheville de chêne pendant la journée.'],
    rain:['Une bonne pluie droite lave la cendre fine entre les billes de cèdre et serre tout le tablier comme un vrai pavé de pierre.'],
    winter:['En novembre j’empile du cèdre fendu bien sec sous le long toit de la remise, prêt dès la première fonte d’avril.'],
    known:['Beau travail de forge sur ce patin-là! Le traîneau va filer droit sur la glace sans déraper d’un seul pouce.'],
    trouble:['Doucement près de mes piles de cèdre! J’ai passé tout l’avant-midi à dresser ces faces-là à la hache large.'],
    about:[
     'Gaston ne laisse jamais repartir une roue de Scollard avec un cercle qui chante.',
     'Célina distingue un chariot de fret du boghei de la malle à un demi-mille à l’est, rien qu’au roulement sur mes billes de cèdre.'
    ]
   }}
 ],
 jobs:[
  {id:'scollard-toll-smithy.runner-shoe',giver:'gaston',title:'Steel Runner for the Royal Mail Cutter',kind:'build',
   offer:'L’hiver arrive plus vite qu’on pense, et le patin de tribord du traîneau de la Malle Royale a cassé son sabot d’acier sur une bille de cèdre gelée. Apporte-moi une barre d’acier et aide-moi à tremper à l’huile et river le nouveau patin sur le chevalet de la cour, et je paie en or, bannock et bière d’épinette.',
   ask:'Help Gaston re-shoe the Royal Mail winter cutter runner',
   steps:[
    {do:'bring',good:'bar',n:1,to:'scollard-toll-smithy.gaston',
     text:'Gaston fait sonner la barre d’acier sur son enclume à corne avec un grand sourire. “Bon fer bien serré! Rejoins-moi au chevalet dehors avec ta bouteille d’huile à trempe.”',
     log:'Brought a steel bar to Gaston Deschamps at Scollard Toll-Smithy.'},
    {do:'mend',good:{oil:1},at:'scollard-toll-smithy',x:-4.2,z:-6.6,label:'Temper and rivet the fresh steel runner shoe onto the Royal Mail trestle',
     text:'Tu passes l’huile sombre sur l’acier rouge cerise pendant que Gaston rive quatre clous forgés bien à ras dans le patin de frêne courbé. Un nuage de vapeur blanche file sur la cour de cendre.',
     log:'Tempered and riveted the starboard steel runner for the Scollard Royal Mail cutter.'}
   ],
   reward:{gold:26,bannock:2,sprucebeer:2},after:'Un patin d’acier tranchant prêt pour dix hivers de Malle Royale sur la route soixante-quatre.'}
 ]
}
