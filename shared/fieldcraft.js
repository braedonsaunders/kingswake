// Multipliers on the distance at which the animal normally flushes.
// Sight in daylight, footfall, scent carried by wind, night vision.
// Quiet species give themselves away by what they do (quills, a slap,
// a splash or a foot on the leaves) rather than calling on a timer.
function kind(eye,ear,nose,dark,call,rate,alarm,reach){
 return {eye,ear,nose,dark,call,rate,alarm,reach}
}
export const fieldcraft={
 deer:kind(.77,1,1,.85,'step-forest',1,'blow',25),
 elk:kind(.84,1,1.13,.79,'elk-call',1.52,'blow',145),
 moose:kind(.54,.97,1.37,.77,'moose',1,'huff',160),
 bear:kind(.59,.9,1.8,.98,'huff',.82,'bear',42),
 wolf:kind(.97,1.19,1.26,1.15,'wolf',1,'huff',194),
 fox:kind(.86,1.24,.91,1.08,'fox',1,'step-grass',107),
 coyote:kind(1,1.14,1.12,1.05,'coyote-call',1.43,'dog-bark',156),
 lynx:kind(1.05,1.19,.65,1.23,'step-grass',.82,'hiss',18),
 wolverine:kind(.73,.82,1.58,1.08,'huff',.81,'huff',44),
 marten:kind(.81,1.04,.82,.94,'chitter',1.36,'step-wood',32),
 fisher:kind(.89,.95,1.16,1.02,'step-forest',1.19,'hiss',19),
 mink:kind(.86,1.03,.95,1,'plop',1.38,'hiss',16),
 muskrat:kind(.66,.97,1.01,.8,'plop',1.42,'plop',24),
 beaver:kind(.62,1.07,1.11,.83,'knock',1.32,'slap',28),
 loon:kind(1.08,.86,.1,.72,'loon',1,'splash',184),
 otter:kind(.92,1.03,.82,.86,'otter',1,'splash',62),
 turtle:kind(.93,1.16,.27,.41,'plop',1.27,'plop',15),
 rattlesnake:kind(.82,1.36,.75,.93,'step-grass',1.5,'hiss',9),
 hare:kind(.99,1.36,.7,.96,'step-grass',1.38,'thump',15),
 skunk:kind(.52,1,1.37,.72,'step-grass',1.06,'hiss',13),
 porcupine:kind(.53,1.07,1.09,.84,'step-forest',.94,'hiss',12),
 raccoon:kind(.86,.88,1.07,1.16,'chitter',.79,'chitter',22),
 squirrel:kind(.96,1.11,.42,.54,'squirrel',1,'chitter',40),
 chipmunk:kind(.87,1.04,.47,.42,'chitter',1.24,'squirrel',24),
 frog:kind(.84,1.28,.08,.92,'croak',1,'plop',19),
 swan:kind(1.14,.88,.14,.68,'swan-call',.64,'wings',134),
 mallard:kind(1.05,.99,.15,.69,'duck',1,'wings',74),
 merganser:kind(1.06,.86,.16,.62,'duck',.74,'wings',57),
 chickadee:kind(.89,1,.03,.42,'songbird',1.19,'wings',49),
 grouse:kind(.91,1.15,.17,.54,'wings',.73,'wings',34),
 woodpecker:kind(.99,.94,.04,.53,'woodpecker',1,'wings',91),
 heron:kind(1.17,.93,.1,.76,'heron',1,'wings',74),
 eagle:kind(1.65,.97,.08,.51,'eagle',1,'wings',162),
 osprey:kind(1.56,.82,.05,.4,'osprey-call',1.31,'splash',126),
 cormorant:kind(1.17,.72,.06,.52,'splash',.86,'wings',65),
 peregrine:kind(1.74,.77,.1,.49,'falcon-call',1.51,'wings',132),
 raven:kind(1.34,1.08,.17,.76,'raven',1.05,'wings',134),
 owl:kind(1.12,1.7,.03,1.38,'owl',.94,'wings',144),
 canadaGoose:kind(1.2,.93,.16,.72,'goose',.89,'wings',164)
}
const {max,min,sin,cos}=Math
// Only a moving walker makes a sound. Facing and cover affect sight
// alone. Quiet clothes cannot hide a scent blowing straight at a nose.
export function notice(kind,e,p,d,pace,quiet,wind,night,snow,lamp,visible,hide){
 const f=fieldcraft[kind],dx=(p.x-e.x)/(d||1),dz=(p.z-e.z)/(d||1)
 const face=dx*sin(e.yaw)-dz*cos(e.yaw)
 const gust=dz*cos(wind.yaw)-dx*sin(wind.yaw)
 const nose=(hide?.nose??1)*f.nose*(.1+.74*max(0,gust)**2)*min(1,wind.speed/9)
 const ear=(hide?.ear??1)*f.ear*quiet*min(1.65,pace*.225)*(1+.21*snow)
 const eye=(hide?.eye??1)*f.eye*(lamp?1.27:quiet*(night?f.dark:1))*(face<-.61?.31:face<0?.79:1)*(.53+min(.63,pace*.14))
 const best=max(nose,ear)
 if(eye>best&&visible())return {strength:eye,sense:'seen'}
 return {strength:best,sense:nose>ear?'scent':'heard'}
}

// The final slot in a family is seasonal. A short delay on the same
// surveyed trail puts the small tracks behind the leading animal's.
const broods={
 bear:[42,108,.48],deer:[54,108,.58],wolf:[53,94,.56],fox:[48,89,.57],coyote:[54,97,.54],
 hare:[46,93,.62],skunk:[60,95,.59],raccoon:[58,106,.55],porcupine:[55,92,.61],
 beaver:[57,110,.56],muskrat:[58,92,.67],otter:[56,103,.57],mink:[61,95,.64],
 mallard:[54,86,.43],merganser:[60,93,.45],swan:[55,102,.43],loon:[62,94,.48],grouse:[57,87,.51]
}
export function family(h){
 if(h.local||h.perch||h.trunk||h.log?.kind==='moss'||h.kind==='deer'&&h.n<2)return
 const brood=broods[h.kind]
 if(brood&&(h.seed*17%1)<.47)return brood
}
