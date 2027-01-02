// Ranks run down each column. Bracketed pairs are alternative lessons.
const finish=(id,name,sequence,effect)=>({id,name,zones:sequence.split(' '),effect,
 text:sequence.split(' ').map(k=>k[0].toUpperCase()+k.slice(1)).join(' → ')+' · '+({knockback:'Drive them back',disarm:'Disarm',gap:'Find an armour gap',down:'Knock down'})[effect]+'.'})
const gift=(id,name,text)=>({id,name,text})
export const perks={
 oneHanded:[
  gift('shortRest','Short rest','Catch your breath on the second light cut.'),
  gift('looseWrist','Loose wrist','A dodge keeps your place in a string of cuts.'),
  [finish('stopCut','Stop cut','right low top','knockback'),
   gift('drawBreath','Draw breath','A counter fills enough breath for a dodge.')],
  gift('recoverPoint','Point up','Change the direction of a one-handed feint later.'),
  gift('backBeat','Back beat','A third cut readies a quick dodge.'),
  [gift('steadyWrist','Steady wrist','A counter steadies your hand against the next stagger.'),
   gift('narrowMiss','Narrow miss','Keep your place in the chain after a missed sword cut.')],
  gift('freeReply','Free reply','A sword riposte costs no stamina.'),
  finish('firstBlood','First blood','left low right','disarm')
 ],
 twoHanded:[
  gift('longBreath','Long breath','Rest your arms between blows after a heavy hit.'),
  gift('highGuard','High guard','Parry a thrust to ready a free heavy swing.'),
  [gift('wideArc','Wide arc','A heavy swing can catch a second foe. Spears thrust straight.'),
   finish('setPoint','Set point','low top','knockback')],
  gift('plantFeet','Plant feet','A heavy blow landed mid-swing steadies you against stagger.'),
  gift('fullTurn','Full turn','Catch two foes to recover the cost of a dodge.'),
  [gift('haulBack','Haul back','A kill resets your dodge.'),
   gift('lowGuard','Low guard','A block lets you strike at once.')],
  finish('deepArc','Deep arc','top left low','down'),
  gift('secondWindCut','Second wind','A killing blow fills your stamina.')
 ],
 dualWield:[
  gift('crossEdge','Crossed edges','A hit with your other hand draws blood.'),
  gift('twinTurn','Twin turn','Catch a foe mid-swing with your other hand to spoil their aim.'),
  [finish('twinSnag','Snag','right left','disarm'),
   gift('twinSlip','Slip','A hit with your other hand resets your dodge.')],
  gift('twinBreath','Between blades','Your other hand restores a light cut’s worth of breath.'),
  gift('twinHeel','Heel cut','Your other hand slows a bleeding foe.'),
  [gift('twinAnswer','Second answer','A hit with your other hand readies a sword riposte.'),
   gift('twinWatch','Close watch','Feint with two weapons until release.')],
  finish('twinKnot','Tied steel','left right low','gap'),
  gift('twinDance','Dance','Land a hit with your other hand to ready a free sword stroke.')
 ],
 blade:[
  gift('bladeLine','Long measure','The third sword cut sweeps two foes.'),
  gift('bladeBlood','Red edge','A counter opens a bleeding wound.'),
  [gift('bladeLeg','Hamstring','Cut low with a blade to slow a foe.'),
   gift('bladeHand','Sword hand','Cut high to spoil a foe’s aim.')],
  finish('bladeBack','Along the seam','right top low','gap'),
  gift('bladeBind','Bind','The second cut breaks a bleeding foe’s guard.'),
  [gift('bladeTurn','Turn the edge','A heavy cut spoils an archer’s aim.'),
   gift('bladeSalt','Salt the wound','A heavy cut renews bleeding.')],
  gift('bladePoint','Find the gap','A wider master strike window and double force on a blade counter.'),
  finish('bladeEnd','Last word','left top right','disarm')
 ],
 axe:[
  gift('axeSplinter','Splinter','Breaking a guard with an axe draws blood.'),
  gift('axeHook','Crook','Hook a fleeing foe from behind to slow them.'),
  [gift('axeBow','Bowstring','The first chop spoils an archer’s aim.'),
   gift('axeToe','Toe cut','Chop low to open a foe’s guard.')],
  gift('axeSplit','Split lip','A chop to the head leaves a bleeding wound.'),
  finish('axePress','Crooked haft','left low','disarm'),
  [gift('axeBite','Deep bite','Heavy chops leave a slow bleed.'),
   gift('axeHalt','Catch the haft','A light chop interrupts an ordinary foe winding up.')],
  gift('axeWake','Wake','Heavy chops sweep two foes.'),
  finish('axeTimber','Timber','right left top','down')
 ],
 hammer:[
  gift('maulDent','Dent','A heavy blow leaves a gap in armour.'),
  gift('maulShock','Numb hands','A light blow jars a shooter’s arm.'),
  [gift('maulAnkle','Ankle blow','Low blows slow a runner.'),
   finish('maulBell','Bell stroke','top right','knockback')],
  gift('maulSweep','Swing round','A heavy hammer swing catches a second foe.'),
  gift('maulSet','Set the rivet','Breaking a guard spoils the next shot.'),
  [gift('maulRattle','Rattle','A counter rattles a foe into dropping guard again.'),
   gift('maulPin','Pin down','A counter slows a foe to a crawl.')],
  gift('maulPower','Power blow','A heavy counter strikes with a second hammer’s weight.'),
  finish('maulRing','Ring of iron','left top top','down')
 ],
 marksman:[
  gift('eyeSlot','Eye slit','Aimed shots can find the gap in a helmet.'),
  gift('shaftLeg','Pin the boot','Shoot low to slow a foe.'),
  [gift('shaftArm','Bow arm','Hit above the waist to spoil the next shot.'),
   gift('shaftBleed','Split shaft','Close shots leave a bleeding wound.')],
  gift('shaftOpen','Loose buckle','A head shot leaves an opening for the next blow.'),
  gift('shaftBreak','Break cover','A bolt or arrow hits through a wounded foe’s guard.'),
  [gift('shaftCatch','Catch breath','A distant hit restores a dodge worth of stamina.'),
   gift('shaftShock','Hard stop','A close shot interrupts an ordinary foe’s swing.')],
  gift('shaftDraw','Draw again','A killing shot readies your next dodge.'),
  gift('shaftFar','Far bank','A distant head shot hits with a second arrow’s force.')
 ],
 block:[
  gift('roundGuard','Buckler','Raise the round shield. Strike while guarding to bash.'),
  gift('shieldReply','Return stroke','A clean melee parry strikes back.'),
  [gift('shaftGuard','Catch an arrow','A held shield catches an arrow without spending breath.'),
   gift('shieldShove','Dig in','Block a shove without breaking guard if you have breath.')],
  gift('shieldCatch','Catch the hook','Parrying a hook fills your stamina.'),
  gift('shieldSlip','Roll away','A broken guard readies a dodge.'),
  [gift('shieldEdge','Iron rim','A bash draws blood.'),
   gift('shieldKnee','Low bash','A bash slows the foe.')],
  gift('shieldQuiet','Still arm','A wider window for a master strike.'),
  gift('shieldStone','Keystone','Block a crushing blow at full stamina.')
 ],
 unarmed:[
  gift('fistWind','Body blow','A second punch winds the foe and slows them.'),
  gift('fistJaw','Jaw','High punches spoil a shooter’s aim.'),
  [finish('fistLow','Short jab','low left','knockback'),
   gift('fistWeave','Bob and weave','A punch against an incoming swing readies a dodge.')],
  finish('fistHook','Left hook','left right top','down'),
  gift('fistRest','Shake it out','A counter restores your stamina.'),
  [gift('fistPalm','Palm strike','A heavy punch forces a guard open.'),
   gift('fistKnuckle','Split lip','Heavy punches draw blood.')],
  gift('fistElbow','Elbow','The third punch can catch two foes.'),
  finish('fistFinish','Uppercut','right low left','disarm')
 ],
 lightArmor:[
  gift('lightFall','Roll clear','A hit while running readies your dodge.'),
  gift('lightStep','Light step','Dodge a cut to get your breath back.'),
  [gift('lightDuck','Duck','Dodge an arrow to ready another dodge.'),
   gift('lightSpin','Spin','Dodge a melee blow to ready a sword riposte.')],
  gift('lightCold','Shake off frost','A clean dodge shakes off chill.'),
  gift('lightWake','Splash','Dodge in the shallows to soak the attacker.'),
  [gift('lightBind','Tie off','A clean dodge checks bleeding.'),
   gift('lightSpark','Bright thread','Dodge a shot to restore Will.')],
  gift('lightSlip','Through the gap','Dodge a thrust to ready a free light stroke.'),
  gift('lightDust','Dust in the eyes','Dodge a crushing blow to spoil the attacker’s aim.')
 ],
 heavyArmor:[
  gift('plateStand','Hold ground','A shove cannot stagger you in a heavy coat.'),
  gift('plateBite','High collar','A bite cannot start bleeding.'),
  [gift('plateArrow','Catch on steel','An arrow hit restores stamina.'),
   gift('plateShock','Live steel','A gunshot restores Will.')],
  gift('plateClaw','Studs','A bite slows the attacker.'),
  gift('plateRing','Strike sparks','A heavy blow that breaks your guard opens theirs.'),
  [gift('plateStep','Back step','A gunshot readies a dodge.'),
   gift('plateThrust','Catch the point','A thrust readies a sword riposte.')],
  gift('plateBind','Bound plates','A cut cannot start bleeding.'),
  gift('plateAnswer','Answer in iron','A broken guard readies a free heavy stroke.')
 ],
 restoration:[
  gift('mendClot','Close wounds','Mend stops bleeding.'),
  gift('mendWarm','Warm hands','Mend clears chill.'),
  [gift('mendClean','Clear blood','Mend clears poison.'),
   gift('mendQuick','First aid','Mend closes part of the wound at once.')],
  gift('staffBrace','One hand','Guard while casting with a staff.'),
  gift('mendWake','Wake up','Mend ends a stagger.'),
  [gift('mendEcho','Kindness','Mending a wounded friend heals you too.'),
   gift('mendWard','Spare cloth','Mend wards off fresh bleeding.')],
  gift('mendLight','Night nurse','Mend leaves a light with the patient.'),
  gift('mendDeep','Deep breath','Mend fully restores the patient’s stamina.')
 ],
 combatMagic:[
  gift('spellWake','Afterlight','Fire burns on. Frost hinders aim. Lightning opens a wet guard.'),
  gift('spellSteam','Sudden thaw','Fire on frost bursts into steam and opens a guard.'),
  [gift('spellEmber','Fire · Brand','Fire spoils a shooter’s aim.'),
   gift('spellRime','Frost · Thin ice','Frost opens a wet foe’s guard.'),
   gift('spellArc','Lightning · Copper','Lightning can jump between dry foes in metal armour.')],
  gift('spellGlass','Brittle','Lightning interrupts an ordinary foe slowed by frost.'),
  gift('spellQuench','Quench','Frost quenches burning wounds and stops a swing.'),
  [gift('spellCoal','Fire · Coals','A fire kill restores Will.'),
   gift('spellSnow','Frost · Drift','Frost steadies your hand for a free light stroke.'),
   gift('spellFlash','Lightning · Flash','A lightning hit readies a dodge.')],
  gift('spellBreath','Clear air','Strike an open guard with a spell to regain stamina.'),
  gift('spellBreak','Shatter','Strike a frozen foe with fire to break their guard and draw blood.')
 ]
}
