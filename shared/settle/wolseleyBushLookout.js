// Wolseley Bush-Cruiser Lookout & Shelter ("Poste de Guet de Wolseley")
// French River SW backcountry ridge at (-42850, 14700), 1.15 km inside atlas
// bounds (-44000..44000, -16000..16000), 9.9 km clear of French River 13
// reserve, high dry granite plateau (22.0 m):
// Climbable 13.2 m braced-tamarack Ontario Forestry fire-lookout tower with
// walkable 10 m catwalk balcony, glass-walled alidade cupola & live answering
// brass heliograph mirror, enterable low mossy saddle-notched log Cruiser's
// Shelter (overhanging purlin eave, no porch box, no roof-edge sign), elevated
// bear-proof stilt Provision Cache, canvas bush-surveyor's wall tent, cedar
// canoe rack with ribbed painted-canvas bush canoes, stone-ringed burning(blaze)
// campfire, and 3 lake-wide unique voiced Franco-Ontarian residents.

export const LOOKOUT_ID='wolseley-bush-lookout'
export const LOOKOUT_X=-42850
export const LOOKOUT_Z=14700

const {sin,max,min}=Math

// Deterministic state for the 13.2 m lookout tower's brass heliograph mirror,
// distant Daoust Ridge reply-flash, roof wind-vane pennant, and campfire.
export function wolseleyLookoutState(time=0,flashBoost=0){
 const t=Number.isFinite(time)?time:0
 const f=max(0,min(1,flashBoost||0))
 const mirrorYaw=sin(t*(.48+f*1.4))*1.15
 const mirrorGlint=min(1,.38+(.5+.5*sin(t*(2.1+f*6.2)))*.42+f*.45)
 const vaneYaw=.35+sin(t*.72)*.48+sin(t*1.9)*.12
 const fireGlow=min(1,.62+sin(t*3.1)*.16)
 // Distant Morse reply blink from Daoust Ridge across the eastern forest!
 const morse=f>.05&&f<.88?(sin(t*13.5)>0.15&&sin(t*3.7)>-0.2?1:0):0
 return {mirrorYaw,mirrorGlint,vaneYaw,fireGlow,flashBoost:f,replyBlink:morse}
}

// Hilarious two-way cross-forest heliograph conversation from the 10 m catwalk
// with Octave on Daoust Ridge (7.1 km east) and a Lake Nipissing steamer captain!
export function wolseleyHeliographReply(count=1,ctx={}){
 const n=max(1,Math.floor(count||1))
 if(ctx.isRain){
  return {
   n,
   rewardGold:0,
   sound:'wood',
   flag:'wolseley-flashed-heliograph',
   line:'Tu cliques le volet de laiton sur la galerie, mais sous la pluie le soleil est en congé! D’en bas Elzéar crie en riant: “Attends une éclaircie là-haut, mon ami, ou fais clignoter mon fanal à pétrole pour agacer Octave!”'
  }
 }
 if(ctx.isEvening){
  return {
   n,
   rewardGold:0,
   sound:'bell',
   flag:'wolseley-flashed-heliograph',
   line:'Dans la brunante, tu fais clignoter la lampe ambre de la coupole par-dessus la mer de pins vers la crête Daoust. Deux secondes plus tard, une petite étoile jaune te répond à sept kilomètres! Octave clignote en Morse: “ÉTEINS TA LANTERNE, ELZÉAR, TU ATTIRES TOUS LES MOUSTIQUES DU COMTÉ!”'
  }
 }
 const replies=[
  {
   rewardGold:0,
   line:'Tu vises la crête Daoust dans l’anneau de laiton et tu envoies trois éclats de soleil par-dessus les pins. Deux secondes plus tard, un point d’or vif clignote en retour à l’horizon! Octave te répond en Morse: “PAS DE FEU ICI, JUSTE MON RAGOÛT QUI BRÛLE, ARRÊTE DE M’ÉBLOUIR PENDANT QUE JE TOUILLE!”'
  },
  {
   rewardGold:0,
   line:'Tu renvoies un long éclair effronté vers l’est! De l’autre côté de la forêt, la crête Daoust répond aussitôt à coups rapides: point-point-point-trait! Octave clignote: “C’EST ENCORE TOI, ELZÉAR? JE TE JURE QUE CE N’EST PAS UN FEU DE BROUSSE, C’EST MA CHEMISE ROUGE QUI SÈCHE SUR LA CORDE!”'
  },
  {
   rewardGold:ctx.alreadyWonBet?0:2,
   flagExtra:'wolseley-octave-bet',
   line:ctx.alreadyWonBet
    ?'Un deuxième miroir se met à clignoter depuis le chenal du sud! C’est encore le capitaine du vapeur sur la baie qui s’en mêle: “SI VOUS FAITES UN CONCOURS DE MIROIR LÀ-HAUT, DITES AU CUISINIER QUE LE CAFÉ EST PRÊT!”'
    :'Un deuxième point lumineux répond depuis le chenal de la baie, puis Octave clignote six petits points vexés! Elzéar rit du pied de l’escalier et te lance deux couronnes d’argent dans sa casquette: “Bravo, mon ami! Octave avait parié deux couronnes que personne ne grimperait cette tour avant juillet. Tu viens de gagner son pari!”'
  },
  {
   rewardGold:0,
   line:'Tu envoies un dernier clin d’œil de soleil par-dessus les cimes! Là-bas sur la crête Daoust, le miroir clignote deux fois puis s’éteint net. Octave ferme son volet avec un dernier message: “BONSOIR LES MALINS! SI VOUS AVEZ DU TEMPS À PERDRE LÀ-HAUT, RAPPORTEZ-MOI MON CHAPEAU QUE LE VENT A VOLÉ MARDI!”'
  }
 ]
 const pick=replies[(n-1)%replies.length]
 return {
  n,
  rewardGold:pick.rewardGold||0,
  sound:'bell',
  flag:pick.flagExtra||'wolseley-flashed-heliograph',
  line:pick.line
 }
}

export const wolseleyBushLookout={
 id:LOOKOUT_ID,size:'cluster',kind:'Forestry fire-lookout tower & bush-cruiser shelter',on:'bush',
 name:'Wolseley Bush-Lookout',x:LOOKOUT_X,z:LOOKOUT_Z,yaw:0,r:42,view:480,
 text:'A climbable thirteen-metre braced-tamarack Ontario Forestry fire-lookout tower rising above the French River pines, crowned by a walkaround catwalk, glass cupola, and a brass heliograph mirror that flashes back and forth with an irritable rival ranger seven kilometres east. Below the tower stand a low mossy saddle-notched log shelter, an elevated tin-collared bear cache, a canvas surveyor’s tent, upturned cedar-and-canvas portage canoes, and a stone-ringed birch campfire.',
 sight:[
  [0,0,16],[-10,6,12],[12,-9,12],[-9,-6,12],[4,-6,12],[10,2,11]
 ],
 buildings:[
  {id:'cruiser-shelter',type:'cabin',custom:'wolseley-cruiser-shelter',x:-10.5,z:6.2,a:1.25,name:'Abri des Forestiers',paint:0x665e54,seed:541,open:true},
  {id:'provision-cache',type:'store',custom:'wolseley-cache-shed',x:11.8,z:-8.8,a:-1.85,name:'Dépôt de Ravitaillement',paint:0x4b6352,seed:542},
  {id:'privy',type:'privy',x:-16.5,z:-14.5,a:.85,name:'Lookout Ridge Privy',paint:0x544e46,seed:543}
 ],
 props:[
  {id:'forestry-lookout-tower',type:'sawhorse',custom:'wolseley-lookout-tower',x:0,z:0,a:0,fixed:true},
  {id:'camp-woodpile',type:'woodpile',x:-7.6,z:12.2,a:.35},
  {id:'camp-bench',type:'bench',x:1.4,z:-8.4,a:.25},
  {id:'tower-lantern',type:'lantern',x:3.4,z:3.2,a:0},
  {id:'shelter-lantern',type:'lantern',x:-6.2,z:3.8,a:0}
 ],
 paths:[
  [-12.0,16.0,-4.5,6.5,2.4],
  [-4.5,6.5,0.0,0.0,2.4],
  [0.0,0.0,4.2,-6.2,2.2],
  [0.0,0.0,-8.5,-5.5,2.2],
  [0.0,0.0,11.2,-7.8,2.2],
  [4.2,-6.2,10.0,2.0,2.0]
 ],
 beasts:[
  {kind:'dog',x:-5.4,z:5.8,n:1}
 ],
 doings:[
  {id:'climb-tower',sound:'wood',
   lines:['Tu grimpes les trois volées de mélèze jusqu’à la galerie à dix mètres au-dessus des cimes de pins blancs. Le miroir d’héliographe en laiton brille au coin sud-est, pointé droit sur la crête Daoust!']},
  {id:'descend-tower',sound:'wood',
   lines:['Tu redescends les marches de mélèze jusqu’à la clairière du poste de guet.']},
  {id:'flash-heliograph',do:'heliograph',x:2.02,z:2.02,y:10.09,base:{x:0,z:0},reach:2.8,sound:'bell',shared:true,flag:'wolseley-flashed-heliograph',
   label:'Sight the brass heliograph mirror and flash Octave on Daoust Ridge across the pines',
   lines:[
    'You click the brass shutter on the lookout catwalk, throwing three crisp flashes of sunlight east across the white-pine canopy toward Daoust Ridge!'
   ]},
  {id:'brew-bush-tea',do:'work',x:4.2,z:-6.2,reach:3.4,sound:'splash',shared:true,flag:'wolseley-brewed-tea',
   label:'Feed dry birch into the campfire and steep spruce-tip tea in the billy',
   lines:[
    'Tu glisses deux bûches de bouleau blanc dans le cercle de granit et une poignée de pousses d’épinette dans la bouilloire noire. Une bonne vapeur résineuse monte sur la clairière.',
    'Solange lève sa tasse en fer-blanc près de la tente: “Rien de meilleur que le thé d’épinette de Wolseley pour remettre les épaules d’aplomb!” Bouilloires infusées {all}.'
   ],
   evening:'Warm birch flames turn the granite boulders amber and paint dancing firelight across the upturned portage canoes.'},
  {id:'check-alidade-chart',do:'read',x:-8.6,z:-5.2,reach:3.6,
   label:'Inspect Solange’s canvas township survey chart inside the wall tent',
   read:()=>[
    'Canton de Wolseley · Relevé des Forestiers',
    'Cap 074° vers la tour de la crête Daoust (7,1 km, où Octave brûle son ragoût) · Cap 018° vers le bras Ouest. Garder les canots au sec et le lard dans la cache sur pilotis.'
   ],
   lines:['Fine ink contours drawn on oiled linen: compass bearings to Daoust Ridge and West Arm, plus a pencil margin note from Solange tallying how many times Octave mistook his own red shirt for a bush fire.']},
  {id:'take-cruiser-compass',do:'take',x:-7.2,z:5.2,reach:3.4,keep:'wolseley-cruiser-compass',flag:'wolseley-took-compass',
   label:'Pocket a spare brass bush-cruiser sighting compass off the shelter ledge',
   lines:[
    'Tu décroches une solide boussole de forestier en laiton estampillée WOLSELEY RANGER sur la tablette de cèdre devant l’abri. Son aiguille bleuie pointe plein nord sans trembler.',
    'Solange sourit: “Ferme bien le couvercle sur les gros portages, et elle te ramènera chez toi même dans la plus épaisse savane du Nipissing.”'
   ],
   again:['Only Solange’s linen survey tape and brass plumb-bob remain neatly hung on the cedar pegs.']}
 ],
 finds:[
  {id:'shelter-tin',x:-7.8,z:7.4,y:.9,label:'Check the waxed map-case on the Cruiser’s Shelter bench',text:'Three silver coins, a bottle of lamp oil, and a coil of brass wire.',give:{gold:3,oil:1}},
  {id:'tent-pack',x:-10.2,z:-7.4,y:.7,label:'Inspect the canvas portage pack inside the surveyor’s tent',text:'Two warm bannocks and a cold bottle of spruce beer packed in cedar moss.',give:{bannock:2,sprucebeer:1}},
  {id:'cache-box',x:10.2,z:-7.4,y:.8,label:'Open the oiled iron tool-box beside the elevated cache ladder',text:'A forged iron bar and a jar of dark canvas-waterproofing grease.',give:{bar:1,grease:1}}
 ],
 people:[
  {id:'elzear',name:'Elzéar Pellerin',sex:'m',age:53,craft:'Ontario Forestry fire-ranger',
   looks:'forest-green wool ranger tunic, brass binocular case across his chest, caulked leather bush boots, calm far-sighted gaze',temper:'calm',
   day:[[6,[2.8,2.6],'checks the morning lookout tower guy-wires'],[10,[-3.4,2.8],'tallies horizon fire bearings in his notebook'],[14,[3.6,-1.6],'checks the lookout tower stairs and brass sighting charts'],[19,'cruiser-shelter','inks the evening Ontario Forestry watch log']],
   lines:{
    hello:[
     'Bienvenue sur la crête de Wolseley! Treize mètres de mélèze sec mettent notre coupole de verre bien au-dessus des pins, de la rivière des Français jusqu’à la baie Daoust.',
     'Grimpe donc l’escalier jusqu’à la galerie en haut et joue avec notre miroir d’héliographe au coin sud-est! Envoie trois éclats à Octave sur la crête Daoust: je te gage qu’il te répond en moins de trois secondes en maugréant sur son ragoût.',
     'Si tu as une barre de fer et une goutte d’huile à lampe, mon tendeur de paratonnerre nord a pris du jeu dans le coup de vent de jeudi.'
    ],
    again:[
     'Horizon bleu clair sur les quatre quarts aujourd’hui. Pas un seul filet de fumée à l’ouest de Noelville, sauf la marmite d’Octave.',
     'Sers-toi une tasse de thé d’épinette chaud au feu de camp quand tu redescends de la tour.'
    ],
    evening:['À la brunante j’allume la grosse lampe ambre dans la coupole pour que les forestiers et les trappeurs sur la rivière des Français puissent viser droit sur la crête de Wolseley.'],
    rain:['Une bonne pluie sur le Bouclier, c’est les vacances du garde-feu! Ça me laisse le temps de huiler l’alidade en laiton et de resserrer les marches de la tour.'],
    winter:['En novembre on ferme les volets de la coupole, on monte les vivres dans la cache sur pilotis et on rentre en raquettes à Noelville jusqu’à la fonte.'],
    known:['Solide travail de fer sur ce tendeur de paratonnerre! L’orage de juillet peut cogner toute la nuit sans faire vibrer un seul fil.'],
    trouble:['Doucement avec ça près de notre camp d’arpentage! On garde l’huile à lampe juste sous ces pins secs.'],
    about:[
     'Solange Bouchard connaît chaque ruisseau sans nom, chaque portage et chaque crête de pin blanc jusqu’au lac Huron.',
     'Calixte Morissette a bâti cette cache sur pilotis le lendemain où un ours noir de trois cents livres a mangé tout notre baril de lard de juillet.'
    ]
   }},
  {id:'solange',name:'Solange Bouchard',sex:'f',age:43,craft:'bush-cruiser & timber surveyor',
   looks:'rolled khaki canvas field shirt, brass pocket-compass on leather thong, muddy portage boots, warm knowing smile',temper:'warm',
   day:[[6,[-7.4,-5.4],'tallies white-pine cruiser plots at the survey tent'],[10,[5.4,-5.4],'stirs the spruce-tip tea billy over the fire'],[14,[-7.2,-4.6],'tallies French River township contours by the tent'],[19,[2.8,-5.2],'warms supper over the birch campfire at dusk']],
   lines:{
    hello:[
     'Assieds-toi donc sur une bille de cèdre près du feu! Personne ne grimpe jusqu’à la crête de Wolseley sans mériter une tasse de thé aux pousses d’épinette.',
     'Je passe six mois par année à arpenter ces crêtes à la chaîne et à la boussole pour tracer les portages de canot sur la carte de la Couronne.',
     'Jette un œil à ma carte en toile huilée sous la tente si tu veux voir les caps de la rivière des Français, ou prends une de mes boussoles en laiton devant l’abri.'
    ],
    again:[
     'Tu entends comme le bois devient tranquille avant le coucher du soleil? On entend les huards chanter à deux milles sur les chenaux.',
     'Calixte garde nos deux canots de cèdre et toile bien calfatés sur le chevalet à l’est du feu.'
    ],
    evening:['Des braises de bouleau et du thé d’épinette sous le fanal de la tour, ça bat n’importe quel poêle de salon à Sudbury.'],
    rain:['Une tente en toile bien cirée reste sèche comme un biscuit sous l’averse, et la pluie joue la plus belle musique sur la perche faîtière.'],
    winter:['En hiver je mets mes carnets d’arpentage au propre à l’encre près du poêle et je trace nos caches de portage du printemps.'],
    known:['Merci d’avoir aidé Elzéar sur le fil de la tour! Savoir notre paratonnerre bien ancré dans le granit laisse tout le camp dormir en paix.'],
    trouble:['Attention près de ma tente d’arpentage! Un flacon d’encre renversé efface trois semaines de relevés dans le bois.'],
    about:[
     'Elzéar Pellerin repère un feu de camp à douze milles dans la brume d’été rien qu’à la couleur de la fumée.',
     'Calixte Morissette porte un canot de seize pieds sur un mille de portage en granit sans le poser une seule fois.'
    ]
   }},
  {id:'calixte',name:'Calixte Morissette',sex:'m',age:37,craft:'canoe portage packer & tower-hand',
   looks:'faded red wool tuque, rolled grey flannel sleeves, broadaxe in hand, faint scent of cedar resin and pine pitch',temper:'dry',
   day:[[6,[7.6,2.2],'hammers cedar ribs on the upturned portage canoe rack'],[10,[-1.4,12.2],'chops dry white birch for the ridge campfire'],[14,[9.2,-6.4],'hammers tin bear-collars tight on the cache stilts'],[19,[6.2,-4.6],'checks the campfire birch stack at dusk']],
   lines:{
    hello:[
     'Garde tes sacs loin des collets de tôle sur la cache en l’air! Ça a l’air drôle perché à deux mètres du sol, jusqu’à minuit quand un gros ours noir essaie d’y grimper.',
     'On monte toute notre farine, notre lard salé et notre huile à lampe en canot par les chenaux de la rivière des Français avant de tout porter à dos sur cette crête.',
     'Regarde nos deux canots de cèdre et toile retournés à l’est du feu: pleins d’égratignures de granit et de rustines de gomme d’épinette, mais pas une goutte ne rentre!'
    ],
    again:[
     'Rien ne se fend plus droit pour un feu de camp que du bouleau blanc bien sec. Ça flambe clair et ça fait des braises nettes.',
     'Elzéar dit que notre tour de mélèze balance d’un demi-pouce par grand vent d’ouest, juste assez pour garder le garde-feu réveillé.'
    ],
    evening:['J’empile toujours le bouleau sec près du cercle de granit avant la brune pour que personne ne manie la hache dans le noir.'],
    rain:['La mousse d’épinette mouillée rend la roche glissante comme du suif, alors je vérifie chaque quille de canot après un portage sous la pluie.'],
    winter:['L’hiver je cintre mes varangues de cèdre à la vapeur et je vernis nos avirons pour la débâcle d’avril.'],
    known:['Beau tendeur bien serré sur la tour! Même les corbeaux perchés sur la coupole ont l’air plus d’aplomb aujourd’hui.'],
    trouble:['Recule de mes canots retournés! Raccommoder de la toile déchirée à cinquante milles du village, c’est la corvée de personne.'],
    about:[
     'Elzéar Pellerin n’oublie jamais un seul blais d’arbre ni une source d’eau claire.',
     'Solange Bouchard dessine une plus belle carte sur une souche de cèdre que bien des arpenteurs dans un bureau.'
    ]
   }}
 ],
 jobs:[
  {id:'wolseley-bush-lookout.tower-wire',giver:'elzear',title:'Turnbuckle for the Lookout Lightning-Rod',kind:'build',
   offer:'Le grand coup de vent de la semaine passée a cassé le tendeur forgé qui ancre le fil de cuivre du paratonnerre de notre tour au roc nord. Apporte-moi une barre d’acier et viens huiler et serrer le nouveau tendeur au pied de la tour, et je paie en or, bannock et bière d’épinette.',
   ask:'Help Elzéar re-anchor the Wolseley lookout tower lightning-rod',
   steps:[
    {do:'bring',good:'bar',n:1,to:'wolseley-bush-lookout.elzear',
     text:'Elzéar soupèse la barre d’acier dans sa main gantée en souriant. “Du bon fer solide. Rejoins-moi au poteau nord en mélèze avec une goutte d’huile et on retend le paratonnerre.”',
     log:'Brought a steel bar to Elzéar Pellerin at Wolseley Bush-Lookout.'},
    {do:'mend',good:{oil:1},at:'wolseley-bush-lookout',x:-1.8,z:-2.4,label:'Oil and tension the north lookout tower lightning-rod turnbuckle',
     text:'Tu huiles les filets forgés et tu serres le tendeur contre la roche de granit jusqu’à ce que le câble de cuivre vibre bien droit jusqu’au sommet de la coupole.',
     log:'Tensioned and anchored the Wolseley lookout tower lightning-rod wire.'}
   ],
   reward:{gold:28,bannock:2,sprucebeer:2},after:'Une tour de guet de treize mètres bien mise à la terre, prête pour tous les orages d’été sur la rivière des Français.'}
 ]
}
