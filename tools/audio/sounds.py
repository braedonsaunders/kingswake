"""Sound effects. Each key is one small file with all its variants in a row, and public/sound/fx/index.json says where they start.

  python sounds.py [key ...]          record what is missing, then build everything
  python sounds.py --again key ...    record these again

hits  several separate strikes in one take, cut apart at each onset
each  one strike per take, the loudest event of each is kept (n takes)
one   whole takes, trimmed (n takes)
keep and like: of all takes only the best few are used, judged by what YAMNet hears in them
       When picks.json (match.py) knows a key, it decides instead: it compares a sound with its own description
loop  a bed that repeats without a seam. The file holds a little of the end before it and of the start after it
"""
import concurrent.futures as pool, json, subprocess, sys
import numpy as np
import eleven
from eleven import GAME, WORK
from hear import db, frames, load

RAW, OUT, OLD, RATE = WORK / 'fx', GAME / 'public/sound/fx', WORK / 'original', 44100
DRY = ', close-mic foley recording, completely dry, silent background, no music, no voices'
FAR = ', field recording, no music, no voices'


def hits(text, seconds=8, most=.7, want=6, takes=1, lead=.006, old=()): return dict(kind='hits', text=text, seconds=seconds, most=most, want=want, takes=takes, lead=lead, old=old)
def one(text, seconds=4, takes=2, old=(), most=9, **more): return dict(kind='one', text=text, seconds=seconds, takes=takes, old=old, most=most, **more)
def each(text, seconds=1.5, takes=6, most=1.2, lead=.01, plain=False, **more): return dict(kind='each', text=text if plain else 'One single ' + text + ', only once' + DRY, seconds=seconds, takes=takes, most=most, lead=lead, old=(), **more)
def loop(text, seconds=20, takes=1, **more): return dict(kind='loop', text=text, seconds=seconds, takes=takes, old=(), **more)
def tuned(source, pitch, most=5): return dict(kind='tuned', text='', seconds=0, takes=0, old=(), source=source, pitch=pitch, most=most)


SOUNDS = {
    # A short involuntary sound, separate from any words said afterwards.
    **{event+'-'+who: each('One adult '+voice+' '+action+'. Single natural human voice, close and dry, no words, no other sounds, no music', seconds, 4, seconds, .045, plain=True)
       for who, voice in [('her', 'woman'), ('him', 'man')]
       for event, action, seconds in [('pain', 'yelps sharply in pain once', .72), ('winded', 'grunts as the breath is knocked out of them by a punch to the stomach', .82), ('dying', 'gives a low pained groan that fades into a last rattling breath', 1.55)]},
    # On foot
    'step-grass': each('Footstep walking in dry grass', .7, 20, .5, plain=True, keep=9),
    'step-forest': each('footstep of a boot on dry leaves and pine needles on the forest ground, soft crunch', .7, 14, .5, keep=9, like=('Crunch', 'Walk, footsteps', 'Rustling leaves', 'Rustle', 'Crumpling, crinkling'), never=('Coin (dropping)', 'Scissors', 'Ratchet, pawl')),
    'step-wood': each('footstep of a heavy leather boot on the hollow thick planks of a wooden pier', .7, 9, .5),
    'step-board': each('Footstep on a creaky wooden floor', .7, 20, .55, plain=True, keep=9),
    'step-stone': each('footstep of a leather soled boot on a cobblestone street', .7, 9, .45),
    'step-gravel': each('footstep of a boot crunching on small gravel stones', .7, 14, .5, keep=9, like=('Crunch', 'Walk, footsteps', 'Crushing', 'Crumpling, crinkling'), never=('Fart', 'Glass')),
    'step-sand': each('Footstep on wet sand', .7, 20, .5, plain=True, keep=8),
    'step-shallow': each('footstep of a boot wading in ankle deep water, small splash', 1, 8, .8),
    # Fighting
    'scream-her': each('short startled scream of a woman on a boat deck who has just seen a sword', 1.4, 10, 1.3, .03, keep=5, like=('Screaming', 'Shout', 'Yell'), never=('Siren', 'Whistle', 'Laughter')),
    'scream-him': each('short startled shout of a frightened man, no words', 1.2, 10, 1.1, .03, keep=5, like=('Shout', 'Yell', 'Screaming'), never=('Siren', 'Laughter', 'Dog')),
    'panic-deck': one('Thirty frightened people scramble across the wooden deck of a boat: running boots and shoes on hollow planks, chairs scraping and falling over, gasps and shouts without words, completely dry close recording, no echo, no music', 6, 5, most=6, keep=2, like=('Crowd', 'Run', 'Screaming', 'Walk, footsteps'), never=('Applause', 'Cheering', 'Music')),
    'clash': each('hard sword strike, steel longsword blade against steel blade, sharp impact and metallic ring', 1.5, 8, 1.1),
    'parry': each('sword parry, one blade slides off another blade, bright singing steel ring', 1.8, 6, 1.5),
    'block': each('heavy sword blow stopped dead on a steel crossguard, dull weighty clank', 1.2, 6, .8),
    'flesh': each('Butcher chopping raw meat, wet thud', .9, 30, .55, plain=True, keep=6),
    'gore': one('Sword stab into flesh, gore foley', 1, 5, most=.7),
    'armor': each('sword blow on chainmail over a steel breastplate, clank and rattle of iron rings', 1.2, 6, .9),
    'swing': each('fast light whoosh of a thin stick swung through the air, no impact', .8, 12, .5, .04, keep=7, like=('Whoosh, swoosh, swish',), never=('Plop', 'Cough', 'Glass', 'Ding')),
    'swing-heavy': each('slow heavy whoosh of a big wooden staff swung through the air, deep air movement, no metal', 1.1, 10, .8, .06, keep=5, like=('Whoosh, swoosh, swish',), never=('Glass', 'Chink, clink', 'Ding', 'Clang')),
    'thump': each('body blow, shoulder charge into a man in leather armor, dull heavy thump', 1, 5, .7),
    # What somebody does before the blow lands, so that whoever hears it knows which one is coming.
    'draw-cut': each('quick light blade flick, a short sword is whipped up fast, thin metal swish with a rustle of a cloth sleeve', .8, 12, .4, .03, keep=5),
    'draw-heavy': each('man grunts with effort through closed teeth while lifting a heavy sword overhead, leather straps creak', 1.2, 14, .8, .03, keep=5),
    'draw-point': each('sharp intake of breath through the nose, then a steel blade slides forward along leather', 1, 14, .55, .03, keep=5),
    'draw-false': each('blade whooshes and stops short, followed at once by a leather boot scraping on stone', 1, 14, .6, .03, keep=5),
    'draw-shove': each('two quick heavy boot stomps with a rattle of a wooden shield and its iron rim', 1, 12, .5, .03, keep=5),
    'draw-pair': each('two short controlled breaths of a fighter and a small clink of iron', 1.1, 14, .6, .03, keep=5),
    # Powder and shot
    'gun-lever-open': each('lever action carbine lever pulled down briskly, short steel bolt scrape ending in a firm clack', .8, 2, 0.25, .004),
    'gun-lever-close': each('lever action carbine lever snapped back up against the wood stock, tight metallic double click', .8, 2, 0.21, .004),
    'gun-case-out': each('spent brass cartridge case flicked free by a spring rifle ejector, tiny sharp metallic chink', .8, 2, 0.16, .004),
    'gun-case-land': each('empty brass cartridge casing landing on a wooden floor with two tiny bright rattling bounces', .8, 2, 0.43, .004),
    'gun-break': each('double barrel shotgun hinge breaking open, heavy mechanical clunk and brief steel slide', .8, 2, 0.3, .004),
    'gun-shut': each('double barrel shotgun action snapped shut, solid sharp steel lockup', .8, 2, 0.24, .004),
    'gun-drum-out': each('percussion revolver cylinder sliding off its steel pin, faint oily slide with a little clack', .8, 2, 0.29, .004),
    'gun-drum-in': each('heavy revolver cylinder pushed onto its metal spindle, firm hollow clunk', .8, 2, 0.25, .004),
    'gun-spin': each('revolver cylinder spun quickly by hand, brief flutter of steel ratchet teeth slowing to a stop', .8, 2, 0.35, .004),
    'gun-block-open': each('antique rolling block rifle breech rolled open by thumb, steel mechanism clicks back', .8, 2, 0.25, .004),
    'gun-block-close': each('rolling block rifle breech snapped closed with thumb, chunky metal clack', .8, 2, 0.21, .004),
    'gun-gate': each('spring loaded steel cartridge loading gate pushed inward, light high tick', .8, 2, 0.12, .004),
    'gun-shell': each('brass cartridge pushed into a steel chamber, short sliding scrape then a snug click', .8, 2, 0.19, .004),
    'gun-hammer': each('revolver hammer thumbed back to full cock, two quick distinct crisp steel clicks', .8, 2, 0.2, .004),
    'gun-dry': each('dry fire of an empty revolver, hammer falling with a short dead metallic snap, no gunshot', .8, 2, 0.15, .004),
    'gun-slide': each('short pull on a steel revolver barrel assembly, snug mechanical scrape', .8, 2, 0.15, .004),
    'repeater-fire': one('Single lever action carbine gunshot outdoors, close sharp supersonic crack and compact low powder boom, short natural decay, no other sounds, no voices, no music', 2, 3, most=1.8),
    'lock-cock': each('flintlock hammer of an old pistol pulled back to full cock, two distinct crisp mechanical clicks', 1, 14, .55, .02, keep=4),
    'paper-charge': each('paper cartridge crinkles and is torn open with the teeth', 1, 12, .55, .02, keep=5),
    'powder-pour': each('a little dry gunpowder trickles down inside a steel gun barrel, fine grit rustling on metal', 1.2, 12, .7, .02, keep=4),
    'rod-seat': each('iron ramrod pushed down a musket barrel, two tight taps at the bottom with a metallic ring', 1.3, 14, .75, .02, keep=5),
    'pistol-fire': one('One single shot of an old flintlock pistol, a sharp dry crack close by with a very short tail outdoors, no voices, no music', 2, 8, most=1.8, keep=5, like=('Gunshot, gunfire', 'Cap gun', 'Explosion'), never=('Machine gun', 'Fusillade', 'Music')),
    'musket-fire': one('One single shot of a Brown Bess musket fired outdoors right beside the listener, deep heavy boom with a sharp front and a smoky echo rolling over open water, no voices, no music', 3.5, 8, most=3.4, keep=4, like=('Gunshot, gunfire', 'Explosion', 'Boom'), never=('Machine gun', 'Fusillade', 'Music')),
    'scatter-fire': one('One single shot of a blunderbuss, one heavy broad bark and thud, a rattle of small shot hitting wood at the end, no voices, no music', 2.5, 8, most=2.4, keep=4, like=('Gunshot, gunfire', 'Explosion', 'Boom'), never=('Machine gun', 'Fusillade', 'Music')),
    'rifle-fire': one('One single shot of an early long barrelled hunting rifle, clean ringing crack outdoors with a long echo coming back from a far shore, no voices, no music', 4, 8, most=3.9, keep=4, like=('Gunshot, gunfire', 'Echo'), never=('Machine gun', 'Fusillade', 'Music')),
    'collapse': each('armored man falls dead on the forest ground, heavy body thud and gear rattle', 1.8, 5, 1.6),
    'bow-draw': each('Drawing back a wooden longbow, wood creaking under tension', 1.6, 13, 1.4, .05, plain=True, keep=3),
    'bow-loose': each('Bow and arrow: the bowstring twangs and the arrow whooshes away', 1.2, 24, .8, keep=6, plain=True),
    'arrow-wood': each('arrow hits a thick wooden post, hard thunk with a short quiver of the shaft', 1, 6, .8),
    'arrow-earth': each('arrow hits soft forest ground, short dull thud', .8, 5, .5),
    'arrow-flesh': each('arrow hits a man in a leather coat, short wet thud', .8, 5, .5),
    'arrow-by': each('arrow whooshes past very close to the ear, fast airy fly-by', .9, 10, .6, .05, keep=5, like=('Arrow', 'Whoosh, swoosh, swish'), never=('Plop', 'Cough', 'Groan')),
    'glint': each('single tiny bright metallic glint, thin steel shing of a sharp blade edge catching the light, very short high ring', .8, 6, .6, keep=3),
    'sword-drop': each('steel sword dropped on forest ground, one short clatter of blade and hilt on earth and stones', 1.2, 6, 1),
    'last-blow': each('huge cinematic final sword blow, deep sub bass impact with a heavy blade cutting through armor, slow ringing tail', 2.4, 5, 2.2, keep=2),
    'heartbeat': one('single slow deep human heartbeat, lub dub, muffled, close, no reverb', 1.2, 5, most=1),
    'draw': each('longsword drawn from a leather scabbard, scrape with a soft metallic ring at the end', 1.5, 4, 1.3, .03),
    'sheathe': each('Sword sliding into its scabbard', 1.3, 12, 1.1, .03, plain=True, keep=4),
    # Work
    'axe': each('stroke of a felling axe biting deep into the trunk of a living pine tree, solid woody chop', 1.1, 9, .8),
    'creak': each('loud wooden creak and crack of a tall tree starting to fall, timber splitting', 3.2, 8, 3, .05, keep=4, like=('Creak', 'Crack', 'Wood', 'Squeak'), never=('Liquid', 'Splash, splatter')),
    'treefall': one('A tall pine tree cracks, falls through branches and hits the forest floor with a heavy ground shaking crash' + FAR, 6, 3, most=6.5),
    'split': each('Splitting firewood with an axe, wood cracks apart', 1.5, 14, 1.3, plain=True, keep=6),
    'pick': each('stroke of an iron pickaxe on hard rock, sharp clink and a few small stones falling', 1.2, 8, .9),
    'dig': each('stroke of a shovel cutting into earth and lifting soil', 1.4, 6, 1.2, .02),
    'pour': each('Shovel of dirt and gravel dumped on the ground', 1.5, 14, 1.3, .02, plain=True, keep=5),
    'rockfall': one('Rocks break loose and tumble down inside a stone tunnel, rubble settling' + FAR, 4, 2, most=4),
    'hammer': each('Hammering a nail into wood', .8, 18, .55, plain=True, keep=7),
    'saw': each('long stroke of a hand saw through a wooden plank', 1.3, 6, 1.1, .03),
    # Ships
    'cannon-near': one('One single shot of a huge eighteenth century naval cannon fired on deck right next to the listener, violent sharp crack, deep chest-hitting boom, then a long rolling echo over open water, no voices, no music', 5, 4, most=5.5),
    'cannon-far': one('One single distant cannon shot from a warship a kilometre away across a lake, soft low boom with a long rolling echo from the hills, no voices, no music', 6, 3, most=6),
    'ball-splash': one('A heavy cannonball hits deep water close by, sharp slap, tall column of water rises and rains back down' + FAR, 3.5, 3, most=3.5),
    'ball-by': each('cannonball flies past close overhead, low ripping whoosh with doppler', 1.5, 4, 1.3, .1),
    'hull-smash': one('A cannonball strikes the side of a wooden warship right next to the listener: one colossal crack, thick oak planks burst apart, heavy splinters clatter down on the deck, completely dry close recording, no echo, no voices, no music', 2.6, 8, most=2.4, keep=5, like=('Smash, crash', 'Wood', 'Crack', 'Splinter', 'Breaking'), never=('Glass', 'Shatter')),
    'grape-hit': one('A burst of dozens of small iron balls peppers the planks of a wooden ship within half a second, fast rattling thuds and small splinters, completely dry close recording, no echo, no voices, no music', 1.8, 7, most=1.5, keep=4, never=('Glass', 'Machine gun', 'Fireworks')),
    'sail-tear': one('A heavy canvas sail under strain is ripped open by chain shot, loud tearing cloth, two ropes snap and a wooden block swings against a mast, completely dry close recording, no echo, no voices, no music', 2.4, 6, most=2.2, keep=4),
    'chain-fly': one('Two iron balls joined by a chain whirl past through the air close by, fast pulsing whirring whoosh with rattling chain links, completely dry, no voices, no music', 1.6, 6, most=1.4, keep=3),
    'hot-quench': one('A red hot iron ball plunges into cold water, one splash and a long violent hiss of steam, completely dry close recording, no voices, no music', 2.6, 5, most=2.6, keep=3),
    'hull-hit': one('A cannonball smashes through the thick oak hull of a wooden ship, massive splintering impact, planks and debris falling, no voices, no music', 3, 4, most=3),
    'mast-crack': one('The tall wooden mast of a sailing ship cracks, splits and crashes down on the deck with ropes and canvas, no voices, no music', 5, 2, most=5),
    'bolt': each('shot of a large ship mounted ballista, heavy wooden thump and thrum of thick rope', 1.5, 5, 1.3),
    'sail': one('A big canvas sail is let go, drops, flaps once and fills with wind with a deep soft boom, ropes creak, no voices, no music', 4, 3, most=4),
    'furl': one('A heavy canvas sail is hauled in and gathered by hand, cloth rustle, ropes running through wooden blocks, no voices, no music', 4, 2, most=4),
    'rope': each('pull of a thick hemp rope through a wooden pulley block, creak and squeak', 1.6, 6, 1.5, .04),
    'anchor-drop': one('Heavy anchor chain rattling out and a big splash', 3, 8, most=3, keep=2),
    'anchor-raise': one('A wooden capstan turns with steady pawl clicks as an anchor rope is wound in, dripping water, no voices, no music', 5, 2, most=5),
    'groan': each('Old wooden sailing ship creaking and groaning, deep timber creak', 2.8, 14, 2.6, .1, plain=True, keep=6),
    'luff': one('A slack canvas sail flaps and snaps in the wind three times, ropes slapping, no voices, no music', 3, 2, most=3),
    'grapple': one('Metal grappling hook clanks on a wooden deck and a rope pulls tight', 1.8, 10, most=1.8, keep=3),
    'run-aground': one('The keel of a wooden boat grinds onto a gravel shoal and stops with a groan of timber, no voices, no music', 4, 2, most=4),
    'pipe': one('A boatswain pipe, naval bosun whistle call, two clear notes rising then falling, heard on deck in open air, no voices, no music', 2.5, 3, most=2.6),
    'quarters': one('A single field snare drum beats a fast urgent roll call to battle stations on the deck of a wooden ship, no voices', 4, 2, most=4.2),
    'cheer': one('A crew of fifteen men on a wooden ship cheer once together, hearty, open air, no words, no music', 3, 3, most=3.2),
    'heave': one('Group of men shouting a loud heave grunt together in effort, pulling a rope', 3, 8, most=3, keep=2),
    'horn': one('One long deep blast of a medieval war horn from a ship across the water, distant echo, no voices, no music', 4, 2, most=4.5),
    'bell-ship': each('double strike of a small brass ship bell, ding ding, clear ring', 2.6, 3, 2.6),
    'bell-town': one('One single strike of a large old bronze church bell in a harbour town, long warm decay, no voices, no music', 6, 2, most=6.5),
    'bell-alarm': one('A town watch alarm bell rung fast and urgently by hand, about eight strikes, no voices, no music', 4, 2, most=4.5),
    # Things
    'door': one('A heavy old wooden door with an iron latch opens on creaking hinges' + DRY, 2.5, 2, most=2.2),
    'door-shut': one('A heavy old wooden door is pushed shut, thud and iron latch falls' + DRY, 2, 2, most=1.6),
    'chest': one('An old wooden chest with iron bands is opened, lock clicks, hinges creak' + DRY, 2.5, 2, most=2.4),
    'coin': each('small handful of old silver coins dropped on a wooden counter', 1.2, 6, 1.1),
    'page': each('turn of a thick old parchment page in a large book', 1, 6, .9, .03),
    'cloth': each('Clothes rustling, thick wool cloth movement foley', 1, 16, .8, .03, plain=True, keep=6),
    'splash': each('splash of a swimming arm entering deep lake water', 1.2, 6, 1.1),
    'plunge': one('A man dives into deep water, big splash then bubbles, no voices, no music', 3, 2, most=3),
    'bubbles': each('burst of air bubbles heard under water', 1.4, 4, 1.3, .03),
    'fish': each('Fish jumping out of water, small splash', 1.1, 12, .9, plain=True, keep=5),
    # Living things and weather
    'gull': one('Herring gulls crying at the seaside, loud long laughing seagull calls, kee-ow kee-ow, ocean birds' + FAR, 3, 12, most=2.9, keep=6, like=('Bird'), never=('Dog', 'Bark')),
    'songbird': one('One small songbird sings one short sweet phrase in a quiet pine forest' + FAR, 2.4, 10, most=2.4),
    'raven': one('A big black raven caws, deep hoarse kraa kraa, corvid bird call in the mountains' + FAR, 2, 10, most=1.9, keep=5, like=('Crow', 'Caw', 'Bird'), never=('Pig', 'Oink')),
    'woodpecker': one('Great spotted woodpecker drumming on a tree trunk in a spring forest, rapid wooden knocking burst, birds far away' + FAR, 2.4, 8, most=2, keep=4, like=('Knock', 'Tap', 'Wood', 'Bird'), never=('Frog', 'Croak')),
    'owl': one('A tawny owl hoots once in a dark quiet forest, soft echo' + FAR, 4, 3, most=4.5),
    'eagle': one('Bald eagle call, high pitched chirping screech', 3.5, 9, most=3.4, keep=3),
    'heron': one('Great blue heron squawk, harsh croak', 1.8, 11, most=1.8, keep=3),
    'baa': one('One sheep bleats once in a field, short and natural' + DRY, 2, 4, most=1.8),
    # The clay plain
    'cluck': one('One brown hen clucks softly to herself two or three times, close, farmyard' + DRY, 1.5, 4, most=1.4),
    'squawk': one('One hen startled by somebody, short indignant squawk and a flurry of wings' + DRY, 1.4, 3, most=1.4),
    'cockcrow': one('One farmyard rooster crows once at sunrise, outdoors, a little way off' + FAR, 3, 2, most=3),
    'moo': one('One dairy cow lows once, long and calm, across a field' + FAR, 3, 2, most=3),
    'blow': one('A startled white-tailed deer blows one short sharp breathy snort alarm' + DRY, 2, 2, most=1.4),
    'otter': one('A river otter chirps and chuckles playfully, short bright squeaks' + DRY, 3, 3, most=2.4),
    'chitter': one('A raccoon chitters and purrs quietly to itself, short' + DRY, 3, 2, most=2.4),
    'spray': one('A quick wet pressurized hissing squirt from a small spray, very short' + DRY, 2, 2, most=1.1),
    'plod': one('A small turtle slides off a log and plops into still water' + DRY, 2, 2, most=1.4),
    'loon': one('Common loon wailing call on a lake at night, echo', 4, 10, most=4, keep=4),
    'wolf': one('A real grey wolf howls once, long and mournful, far away in a mountain valley at night' + FAR, 6, 3, most=6.5),
    'thunder-near': one('A lightning bolt strikes close by, violent dry crack then a deep long rolling thunder, no rain, no voices, no music', 7, 3, most=7.5),
    'thunder-far': one('Distant thunder, a soft crack followed by long rolling rumbles over far hills, natural recording, no rain, no voices, no music', 8, 4, most=8.5),
    # Beds
    'shore': loop('Small calm waves rolling onto a pebble shore of a big lake, slow and regular, gentle fizz of water running back over the stones' + FAR, 24),
    'lap': loop('Small lake waves lapping gently against a wooden boat hull and pier posts, close, calm' + FAR),
    # Water under way is low and uneven. Left alone the recordings hiss like a tap, so 'soft' takes the top off.
    'wash': loop('Water streams along the side of a wooden sailing boat moving fast across a lake, recorded from the deck, natural burbling wake with uneven swells, watery, no engine, no hum' + FAR, takes=6, soft=1500),
    'bow': loop('Lake water gurgles and burbles gently along the wooden planks of a slow sailing boat, low round bubbling and soft slaps, uneven, quiet, no hiss' + FAR, takes=4, soft=2600),
    'timbers': loop('Below deck of an old wooden sailing ship under way, slow regular creaking of timber beams, soft water behind the planks' + FAR, 24),
    'rigging': loop('On the deck of a sailing ship in a steady breeze, ropes tapping on the wooden mast, light flutter of canvas, soft wind' + FAR),
    'gale': loop('Strong gale wind howling through the rigging of a sailing ship, canvas straining, steady' + FAR),
    'squall': loop('Violent wind and driving rain over open water, long gusts, rain lashing canvas and planks, steady, no thunder' + FAR, 24),
    'swell': loop('Heavy storm waves on open water, big swells breaking and hissing, steady, no thunder' + FAR),
    'rain': loop('Steady rain in a forest, raindrops on leaves and grass, natural, no thunder' + FAR, 20, 3, keep=1, like=('Rain', 'Rain on surface', 'Raindrop'), never=('Frying (food)', 'Sizzle')),
    'rain-canvas': loop('Raindrops drumming on a canvas tent, steady heavy rain, close, no thunder' + FAR, 20, 4, keep=1, like=('Rain', 'Rain on surface', 'Raindrop'), never=('Train', 'Vehicle')),
    'rain-water': loop('Steady rain falling on the open surface of a lake, fine hiss with many small drops, no thunder' + FAR),
    'rain-roof': loop('Rain on a roof heard from indoors, cosy steady raindrops, no thunder' + FAR, 20, 4, keep=1, like=('Rain', 'Rain on surface', 'Raindrop'), never=('Engine', 'Vehicle')),
    'pines': loop('Strong soft wind through trees, rustling forest', takes=8),
    'canopy': loop('Strong wind moving in slow waves through the tops of a large pine forest, low branches creaking softly, no birds' + FAR),
    'birds': loop('Forest dawn chorus in a northern pine wood, many small songbirds near and far, gentle and natural' + FAR, 24),
    'night': loop('Quiet summer night in a forest clearing, gentle chorus of crickets and katydids in the distance, still air' + FAR, 24),
    'crickets': loop('Crickets at night in tall meadow grass, steady soft chirping' + FAR),
    'frogs': loop('Pond frogs croaking at night in a reed marsh, near and far, steady' + FAR, 24),
    'harbour': loop('Old wooden harbour by day, ropes creak on moored boats, soft water, distant hammering, a few far gulls, far murmur of workers without words' + FAR, 24),
    'dockyard': loop('Shipyard workers hammering and sawing wood in the distance', takes=5),
    'market': loop('Busy open air harbour market by day, friendly chatter of many people without clear words, footsteps on planks, baskets set down, a few coins, a far off seller calling, no music' + FAR, 26),
    'tavern': loop('Inside a warm old wooden tavern, murmur of about twenty people talking without clear words, mugs on tables, soft laughter, no music, field recording', 24),
    'forge': loop('Medieval blacksmith workshop, hammer striking glowing iron on an anvil every two seconds, crackling coal fire behind' + FAR, 24),
    'fire': loop('Small wood fire in a stone fireplace, soft flames with irregular gentle crackles and pops, close' + FAR),
    'bonfire': loop('Large campfire outdoors, deep low flame roar with crackles and pops, steady' + FAR),
    'deep': loop('Hydrophone recording in a quiet lake, muffled water movement, small air bubbles rising now and then, no tones' + FAR),
    'hollow': loop('Low wind blowing softly through a big cave, dark natural cave ambience, no tones, no machines' + FAR, 20, 4, keep=1, like=('Wind', 'Wind noise (microphone)', 'Cave'), never=('Music', 'Power tool', 'Drill')),
    'drip': loop('Inside a narrow rock tunnel, single water drops with long cave echo, very faint air draught' + FAR),
    'row': loop('Rowing boat on a calm lake, wooden oars creak in the rowlocks and splash softly in the water, steady rhythm', 12, 5, keep=1, like=('Rowboat, canoe, kayak', 'Water', 'Boat, Water vehicle', 'Splash, splatter'), never=('Typing', 'Speech', 'Silence')),
    # Fishing, crafts and signs of success
    'strike': one('Fishing rod bending and fishing line whipping through water, splash', 1.8, 8, most=1.6, keep=2),
    'catch': one('A struggling fish is lifted out of the lake on a line, water runs off, quick wet tail slaps' + DRY, 2, 4, most=1.7),
    'landed': one('Big fish flops about on the wooden deck of a boat, wet heavy slaps' , 2.5, 7, most=2.2, keep=3, like=('Slap, smack', 'Splash, splatter', 'Thump, thud', 'Water', 'Flap'), never=('Typing', 'Camera', 'Cap gun', 'Computer keyboard', 'Speech')),
    'plop': each('small stone dropped into calm water, soft plop', .9, 5, .7),
    'snap': each('snap of a thin taut line breaking, tiny dry crack', .6, 5, .4),
    'pluck': each('Picking berries from a bush, leaves rustling', .9, 13, .7, .03, plain=True, keep=5),
    'reel': each('short turn of a wooden fishing reel, quick soft wooden ticks', 1.2, 5, 1.1, .03),
    'rotary': one('A hand cranked iron rock drill grinds into stone for two turns, gears ratchet, gravel falls' + DRY, 2.5, 2, most=2.3),
    'haul': each('heavy sack and a wooden crate set down on a wooden deck', 1.2, 6, 1),
    'food': each('bite of crusty bread and a few chews', 1.4, 4, 1.3, .02),
    'toll': one('One single slow strike of a deep iron bell, solemn, long decay, no voices, no music', 4, 2, most=4.5),
    'success': one('Small hand bell ringing once, bright and clear', 2.2, 8, most=2.4, keep=2),
    'shatter': each('big rock splits and crumbles under a pickaxe, stones fall', 1.8, 8, 1.6, keep=4, like=('Crack', 'Breaking', 'Crunch', 'Smash, crash'), never=('Chewing, mastication', 'Biting', 'Speech', 'Zipper (clothing)', 'Glass')),
    # The wonders
    'falls': loop('Standing close to a broad forest waterfall about eight metres high, steady rushing water, natural' + FAR, 24, 3, keep=1, like=('Waterfall', 'Stream', 'Water'), never=('Vehicle', 'Train', 'Engine')),
    # Under the hills
    'cave-falls': loop('Heavy waterfall crashing into a stone pool inside a huge closed cavern, deep roar with long stone echo' + FAR, 22, 2, keep=1, like=('Waterfall', 'Water', 'Stream'), never=('Vehicle', 'Train', 'Engine')),
    'mine-winch': loop('Old wooden hoist winding up a mine shaft, slow regular iron ratchet clicks, creaking timber drum and a taut rope, no engine' + FAR, 14, 3, keep=1, like=('Ratchet, pawl', 'Creak', 'Mechanisms', 'Gears', 'Clicking'), never=('Speech', 'Engine')),
    'mine-pump': loop('Old cast iron piston water pump works slowly, steady metallic clank and suck, water gushes through a pipe' + FAR, 14, 3, keep=1, like=('Pump (liquid)', 'Water', 'Mechanisms', 'Clang', 'Gurgling'), never=('Speech', 'Music')),
    'mine-fuse': loop('Black powder fuse burns with a steady sputtering hiss, close' + FAR, 8, 3, keep=1, like=('Hiss', 'Sizzle', 'Steam', 'Fire'), never=('Speech',)),
    'bats': one('Small flock of bats flutters past in a rock tunnel, soft quick leathery wing beats and a few thin squeaks', 2.4, 6, most=2.2, keep=3, like=('Bird flight, flapping wings', 'Rodents, rats, mice', 'Bird', 'Squeak'), never=('Speech', 'Music')),
    # The bush, by what grows there
    'cedar-bog': loop('Deep in a wet cedar swamp, slow drops fall from the branches into still pools, moss hushes everything, one distant bird now and then' + FAR, 24, 3, keep=1, like=('Water', 'Drip', 'Raindrop', 'Stream', 'Bird'), never=('Vehicle', 'Speech')),
    'squirrel': one('A red squirrel scolds from a tree, fast dry chattering trill', 2.4, 8, most=2.2, keep=4, like=('Chirp, tweet', 'Bird', 'Animal', 'Squirrel', 'Rodents, rats, mice'), never=('Speech', 'Music')),
    'brook': loop('Small clear brook running over stones in a forest, gentle babbling, close' + FAR, 22, 2, keep=1, like=('Stream', 'Water', 'Trickle, dribble')),
    'spring': loop('Natural hot spring pool, soft irregular bubbling and gurgling of warm water, close, calm' + FAR, 20, 2, keep=1, like=('Bubble', 'Gurgling', 'Water', 'Boiling')),
    'marsh': loop('Marsh at night, spring peepers and a few bullfrogs near and far, still water, soft reeds' + FAR, 24, 2, keep=1, like=('Frog', 'Croak', 'Cricket')),
    'bones': loop('Wind blowing slowly through a huge rib cage of bones on an empty beach, low hollow breathy whistle, tiny bone wind chimes now and then, small waves far away' + FAR, 24, 2, keep=1, like=('Wind', 'Wind chime', 'Wind noise (microphone)')),
    'ironheart': loop('Deep slow heartbeat of a living stone under a mountain, very low soft double thump every three seconds with a warm resonant hum in between, cave' + FAR, 21),
    'whitecity': loop('Quiet stone town square inside high cliffs, a fountain splashes softly, a few footsteps, two or three people speaking far away without clear words, a door, small birds, gentle echo' + FAR, 24),
    'crowd': loop('Outdoor folk festival by a lake at dusk, a few hundred happy people at a distance, laughter, clapping now and then, no music, no clear words' + FAR, 24),
    'gate': one('Huge stone door of a hidden mountain city slowly grinds open, deep rumble, sand trickles, ends with a heavy thud' + FAR, 6, 2, most=6.5),
    'stone': each('heavy millstone turned a short way in a stone socket, deep grinding scrape ending in a solid click', 1.8, 6, 1.6),
    'bell': one('One single strike of a big old bronze bell hanging outdoors over water, warm deep tone, long decay, no voices, no music', 5, 2, most=6),
    'match': each('wooden match struck and flaring up, then a small flame', 1.4, 5, 1.2),
    'pan': each('cast iron frying pan struck hard with a big wooden spoon, loud clang', 1.1, 6, .9),
    'glass-open': each('Metal telescope extending, metallic slide and click', 1.1, 12, .8, .02, plain=True, keep=4),
    'glass-shut': each('Collapsible metal telescope snapping closed, metallic slide and click', 1, 12, .7, .02, plain=True, keep=4),
    'slap': each('beaver slaps its flat tail on calm lake water, sharp loud smack and splash', 1.3, 6, 1.1, like=('Splash, splatter', 'Slap, smack', 'Water'), keep=4),
    'huff': each('Black bear huffing and snorting', 1.6, 14, 1.4, plain=True, keep=5),
    'bear': one('Big black bear stands up and gives one long deep moaning growl, close by, at night' + DRY, 2.6, 3, most=2.6),
    'clatter': one('Wooden barrel lid falls off and a few crates and tin cups tumble onto packed earth, short clatter' + DRY, 2, 3, most=2.2),
    'moose': one('Moose cow calls across a lake at dusk, long nasal moan, far away echo' + FAR, 4, 3, most=4.5),
    'hiss': each('Angry porcupine hissing and chattering its teeth', 1.3, 12, 1.1, plain=True, keep=4),
    'lantern': one('Lighting a paper lantern, soft whoosh of a small flame', 2, 8, most=2, keep=2),
    'card': each('Dealing one playing card, paper card flick', .6, 20, .4, plain=True, keep=8),
    'shuffle': one('Deck of thick old playing cards shuffled and squared on a wooden table' + DRY, 2.4, 3, most=2.4),
    'cardslap': each('Slapping a playing card on a wooden table', .8, 16, .6, plain=True, keep=5),
    'iceboom': one('Thick lake ice booms and cracks in the cold at night, deep eerie pinging boom that travels away under the ice, long echo' + FAR, 5, 4, most=5),
    'flies': one('A dense cloud of small black flies buzzes past close to the ears, swarm, no music' + DRY, 2.5, 3, most=2.4),
    'foghorn': one('One long low breath of an old hand pumped foghorn far out over a foggy lake, soft echo, no voices' + FAR, 4, 3, most=4.4),
    'gust': one('One sudden squall hits a small boat, wind gust, a big wave slaps the hull and spray falls' + FAR, 3.5, 3, most=3.4),
    'munch': one('A big bear takes one huge crunching bite of wood and leather and chews twice' + DRY, 2.2, 3, most=2.2),
    'dog-bark': each('friendly medium sized farm dog barks once, warm and happy, outdoors, close', .9, 6, .7, like=('Dog', 'Bark'), never=('Speech', 'Music'), keep=4),
    'dog-whine': each('happy dog greets somebody it likes with one short excited whine', 1, 4, .9, like=('Dog', 'Whimper (dog)'), never=('Speech', 'Music'), keep=3),
    'dog-pant': one('One contented medium sized dog panting softly, close, no barking' + DRY, 2.6, 3, most=2.6),
    'burner': one('Large balloon burner roars for two seconds and stops, warm deep flame' + DRY, 3, 2, most=3),
    'snore': loop('One big man asleep in a tent snores slowly and deeply, long breath in, long rumbling breath out, a small whistle at the end, no other sound' + DRY, 20, 2, keep=1, like=('Snoring', 'Breathing')),
    'knock': each('polite double knock with the knuckles on an old wooden plank door', 1.2, 6, 1, like=('Knock', 'Door'), never=('Speech', 'Music'), keep=4),
    'sizzle': one('A ladle of cold water thrown on red hot sauna stones, loud long sizzle and a rush of steam that fades' + DRY, 4, 3, most=4),
    'rush': one('Long smooth deep whoosh of air, a big swing passes', 2, 6, most=1.8, keep=2, like=('Whoosh, swoosh, swish', 'Wind')),
    'steamer': loop('Old steam engine of an 1890s paddle steamer running slowly, heard on deck: heavy piston strokes, a soft puff of steam on every stroke, low boiler rumble, steady slow rhythm' + FAR, 22, 4, keep=1, like=('Steam', 'Engine', 'Mechanisms', 'Train', 'Pump (liquid)'), never=('Rain', 'Thunder', 'Fire', 'Speech')),
    'paddles': loop('Old steamboat goes past close by, slow steady paddle wheel thrashing the water, low steam engine beat, no voices' + FAR, 20),
    'steam-whistle': one('One long low lonely steam whistle of an old steamboat far out on a lake at night, long echo, no voices' + FAR, 5, 3, most=5),
    'aww': one('Crowd says aww in disappointment', 2.4, 6, most=2.4, like=('Groan', 'Crowd', 'Sigh'), never=('Singing', 'Music'), keep=2),
    'applause': one('Audience applause and cheering, outdoors, short', 4, 5, most=4, like=('Applause', 'Clapping', 'Cheering'), never=('Music',), keep=2),
    'whistle': one('Town guard blows an old brass pea whistle hard, two short blasts, street echo' + FAR, 1.8, 3, most=1.8),
    'snatch': each('leather purse of coins snatched off a belt, quick cloth rip and jingle', .9, 6, .8, like=('Coin (dropping)', 'Jingle', 'Rattle'), never=('Glass', 'Speech', 'Ratchet, pawl'), keep=3),
    'mark': one('One bright struck harbour buoy bell with a small splash, clean and quick' + FAR, 1.8, 3, most=1.8),
    'wings': one('Pigeons take off, wings flapping', 1.6, 6, most=1.4, like=('Bird flight, flapping wings', 'Pigeon, dove', 'Bird'), keep=3),
    'splutter': each('overripe tomato splats on a wooden wall, wet and juicy', .9, 10, .7, keep=4, like=('Splash, splatter', 'Squish', 'Slap, smack', 'Whack, thwack', 'Plop'), never=('Fart', 'Speech', 'Glass', 'Chink, clink')),
    'gnats': loop('A few lazy house flies buzz around in a small hot wooden shed, near and far, quiet summer afternoon' + DRY, 18, 2, keep=1, like=('Fly, housefly', 'Insect', 'Buzz')),
    # The other lake: what is heard while an echo is being told, and the stone before anybody has touched it.
    'echo-hum': loop('Very soft glass harmonica drone, one quiet warm shimmering tone like a wet finger on a wine glass, slow gentle beating, distant', 12),
    'echo-wake': one('Deep stone cracks open slowly, then a wide airy shimmering whoosh of glass chimes and wind opens up and fades', 5, 2, most=5, keep=1, like=('Whoosh, swoosh, swish', 'Wind chime', 'Chime'), never=('Explosion', 'Scream')),
    'echo-paddles': loop('Several wooden canoe paddles dip into calm water together in a steady rhythm, drips off the blades, a big bark canoe glides, soft water' + FAR, 12),
    'echo-ice': loop('Standing on a huge frozen lake in winter, thin cold wind blows snow over the ice, very faint far off creaks of ice' + FAR, 12),
    'echo-wings': loop('Large white pelicans glide and beat slow heavy wings over a reed marsh, a few low grunts, light wind in reeds' + FAR, 12),
    'echo-flies': loop('Thousands of mayflies flutter round a street lamp on a warm night, dense soft papery rustle of tiny wings' + FAR, 12),
    'echo-saw': loop('Old steam sawmill of the 1890s, big circular saw rips a pine log, then the carriage rolls back, belts slap, steady machinery' + FAR, 14),
    'echo-mill': loop('Inside a large old paper mill, big rollers turning, steady deep machine rumble and hiss of steam' + FAR, 12),
    'echo-chain': loop('Heavy iron chain conveyor hauls wet logs up a wooden slide, slow clank of links, logs bump' + FAR, 12),
    'echo-rails': loop('Railway gang of 1902 lays track, a few men drive iron spikes with sledge hammers far apart, clear ringing steel, open air, no talking' + FAR, 12),
    'echo-train': loop('Small steam locomotive of the 1880s runs slowly past at a walking pace, steady chuffing, wheels click over rail joints' + FAR, 14),
    'echo-gator': loop('Small steam winch engine puffs steadily, gears clatter, steel cable winds in, light steam hiss' + FAR, 12),
    'echo-horn': loop('Large steamship idles in a canal lock, deep slow engine throb, water pours in through gates, no horn' + FAR, 12),
    'echo-bell': loop('Village on a Sunday morning, a church bell rings slowly a street away, a few sparrows' + FAR, 14),
    'echo-dogs': loop('Sled dogs run over packed snow, quick panting, harness bells jingle, wooden runners hiss' + FAR, 12),
    'echo-plane': loop('Single engine propeller float plane of the 1940s idles on a lake, steady radial engine, light chop on the floats' + FAR, 12),
    'echo-drill': loop('Diamond drill rig of the 1950s bores into rock, steady diesel engine and grinding rod' + FAR, 12),
    'echo-truck': loop('Old diesel army trucks idle and creep in low gear on gravel' + FAR, 12),
    'echo-radar': loop('Underground military control room of the 1960s, low ventilation hum, relays click softly, faint slow radar ping' + FAR, 12),
    'echo-camera': loop('An old film camera runs steadily, quick mechanical whirr of the shutter and reels, close' + FAR, 12),
    'echo-quake': loop('Earthquake felt inside a wooden house at night, very deep rumble, dishes and window panes rattle, beams creak' + FAR, 12),
    # The Three Sisters. One stone is recorded, and each sister is given her own note.
    'stone-hum': loop('A tall standing stone sings one single steady low note in the wind, pure sustained tone like a bowed bronze bowl, slow gentle swell, no melody', 20, 3, keep=1),
    'stone-note': each('big singing bowl struck once with a soft mallet, deep clear pure tone, very long decay', 4.8, 6, 4.7, keep=1),
    'hum0': tuned('stone-hum', 146.83), 'hum1': tuned('stone-hum', 220), 'hum2': tuned('stone-hum', 293.66),
    'note0': tuned('stone-note', 146.83), 'note1': tuned('stone-note', 185), 'note2': tuned('stone-note', 220), 'note3': tuned('stone-note', 293.66),
    # The Manitou Islands
    'isle-kettle': one('Water gulps and gurgles deep inside a hollow cave, big slow glugs, echo' + FAR, 6, 6, most=6.5, keep=3, like=('Gurgling', 'Water', 'Liquid', 'Stomach rumble', 'Glug'), never=('Roaring cats (lions, tigers)', 'Sonar', 'Music')),
    'isle-oldman': one('A huge old wooden door creaks open very slowly, long deep creak, big stone hall echo' , 6.5, 6, most=7, keep=3, like=('Creak', 'Squeak', 'Door', 'Wood', 'Groan'), never=('Music', 'Foghorn', 'Vehicle', 'Gong')),
    'isle-fiddler': one('Solo violin plays three bars of a slow sad waltz and stops, far away in a long stone tunnel, echo', 7, 6, most=7.5, keep=2, like=('Violin, fiddle', 'Bowed string instrument'), never=('Siren', 'Alarm', 'Singing')),
    'isle-miner': one('Hammer knocks on a thick timber in a deep mine: one knock, a pause, two knocks, cave echo' , 6, 7, most=6.5, keep=3, like=('Knock', 'Thunk', 'Thump, thud', 'Wood', 'Hammer'), never=('Music', 'Sonar', 'Drum')),
    'isle-caller': one('Woman far away calls hoo-oo across a valley at dusk, two long notes, echo', 5, 8, most=6, keep=3, like=('Yodeling', 'Humming', 'Howl', 'Shout', 'Yell', 'Echo'), never=('Music', 'Singing bowl', 'Siren')),
    'isle-howl': one('Strong wind howls and moans through a cave on a mountain, eerie, rising and falling' + FAR, 11, 7, most=12, keep=3, like=('Wind', 'Howl', 'Wind noise (microphone)', 'Moan'), never=('Sonar', 'Music', 'Roaring cats (lions, tigers)', 'Vehicle')),
    'isle-breath': one('One long deep breath out, a giant sighs in a cave, airy', 4.5, 7, most=5, keep=3, like=('Breathing', 'Sigh', 'Wind', 'Whoosh, swoosh, swish'), never=('Speech', 'Snort', 'Music')),
    'isle-squelch': each('squelching footstep in deep wet mud', .8, 14, .5, keep=6, like=('Squish', 'Splash, splatter', 'Slosh', 'Liquid', 'Water', 'Walk, footsteps'), never=('Crack', 'Breaking', 'Zipper (clothing)', 'Glass')),
    'isle-name': one('Ghostly breathy whisper in a cave, almost a name, unintelligible, echo', 4, 7, most=4.5, keep=3, like=('Whispering', 'Speech', 'Sigh'), never=('Snort', 'Gasp', 'Music')),
    'isle-organ': loop('Solo fairground barrel organ, mechanical street organ with wooden pipes, plays a slow waltz in D minor, 84 bpm, 3/4, simple clear melody, slightly out of tune, no other instruments, no crowd', 32, 2, keep=1, music=True, like=('Music', 'Organ', 'Musical instrument', 'Accordion'), never=('Vehicle', 'Fire')),
    'treasure': one('Iron spade hits the wooden lid of a buried chest, dirt is brushed off, old lid creaks open, coins shift' + DRY, 4, 3, most=4.2),
    # Animals kept for food, and the birds round the harbour
    'pig': one('One farm pig grunts two or three times, short low contented oinks' + DRY, 1.8, 6, most=1.6, keep=4, like=('Pig', 'Oink'), never=('Speech', 'Music')),
    'goose': one('One farmyard goose honks twice, loud and cross' + DRY, 1.8, 6, most=1.6, keep=4, like=('Goose', 'Honk', 'Duck', 'Quack'), never=('Speech', 'Music', 'Vehicle horn, car horn, honking')),
    'goat': one('One goat bleats once, short nasal meh' + DRY, 1.6, 6, most=1.5, keep=4, like=('Goat', 'Bleat', 'Sheep'), never=('Speech', 'Music')),
    'horse': one('Horse neighing and snorting', 2.2, 14, most=2.2, keep=3),
    'duck': one('One mallard duck quacks three times on calm water' + FAR, 1.8, 5, most=1.7, keep=3, like=('Duck', 'Quack'), never=('Speech', 'Music')),
    'fox': one('One red fox gives two short hoarse yapping barks at night in a forest' + FAR, 2.2, 5, most=2.1, keep=3, like=('Fox', 'Bark', 'Dog', 'Animal'), never=('Speech', 'Music')),
    'feed': one('Pouring grain into a wooden bucket', 2, 14, most=1.9, keep=3),
    'milk': one('Milking a cow, squirts of milk into a metal bucket', 2.5, 10, most=2.4, keep=2),
    'hay': each('Rustling straw and hay, armful of hay dropped', 1.4, 18, 1.2, plain=True, keep=4),
    'shears': one('Big iron scissors snip four times, close', 2.2, 6, most=2.1, keep=2, like=('Scissors',), never=('Bleat', 'Speech', 'Gears')),
    # Aboard a steamer
    'engine-bell': each('ring of a small brass engine room bell pulled by a wire, bright ding', 1.4, 5, 1.3, keep=3),
    'valve': one('Steam is let off through the safety valve of an old boiler, strong rushing hiss that fades out' + FAR, 3, 3, most=3),
    'tug-whistle': one('One short cheerful toot of a small steam tug whistle, close by on a lake' + FAR, 2, 4, most=2),
    # On the road, and off the water
    'ride-steam': loop('Close beside the engine of a small 1905 steam motor car driving steadily, quick soft regular chuffing puffs, light burner hiss, small gears purr, no horn, no whistle' + FAR, 14, 3, keep=1, like=('Steam', 'Engine', 'Train', 'Chug', 'Hiss', 'Light engine (high frequency)'), never=('Speech', 'Music', 'Train horn', 'Whistle', 'Bird')),
    'ride-wheels': loop('Narrow solid rubber tyres of an old car roll fast along a dry gravel road, steady gritty rolling, small stones tick on the mudguards, no engine' + FAR, 14, 3, keep=1, like=('Gravel', 'Crushing', 'Vehicle', 'Crunch', 'Car'), never=('Speech', 'Music', 'Engine')),
    'ride-wagon': loop('Wooden carriage with iron tyres rolls along a dirt road, wheels rumble and rattle, wood creaks, leather harness and buckles jingle softly, no horse hooves, no voices' + FAR, 14, 3, keep=1, like=('Rattle', 'Vehicle', 'Creak', 'Jingle, tinkle', 'Wood', 'Cart'), never=('Speech', 'Music', 'Horse', 'Clip-clop')),
    'ride-prop': loop('Early 1912 biplane in flight heard from the open cockpit, wooden propeller beats steadily, slow even engine drone, wind in the wires, constant speed' + FAR, 16, 3, keep=1, like=('Propeller, airscrew', 'Aircraft', 'Fixed-wing aircraft, airplane', 'Aircraft engine', 'Engine'), never=('Speech', 'Music', 'Jet engine', 'Helicopter', 'Chainsaw')),
    'ride-crash': each('old wooden and brass motor car bumps hard into a tree trunk, crunch of wood, clank of a mudguard, parts rattle', 1.6, 10, 1.4, keep=5, like=('Crushing', 'Smash, crash', 'Thump, thud', 'Wood', 'Clang', 'Bang'), never=('Explosion', 'Gunshot, gunfire', 'Glass', 'Shatter')),
    'ride-bump': each('wooden cart wheel drops over a stone, short dull wooden knock and a rattle of springs', .9, 10, .7, keep=5, like=('Thump, thud', 'Knock', 'Thunk', 'Wood', 'Rattle'), never=('Explosion', 'Gunshot, gunfire', 'Glass')),
    'ride-skid': each('car tyres slide sideways on loose gravel, short scrape and spray of small stones', 1.1, 10, .9, keep=5, like=('Gravel', 'Crushing', 'Skidding', 'Crunch', 'Scrape'), never=('Tire squeal', 'Speech', 'Glass')),
    'hoof': each('hoof of a horse hits firm earth, one low soft thud', .5, 16, .35, keep=8, like=('Clip-clop', 'Horse', 'Thump, thud', 'Walk, footsteps', 'Thunk'), never=('Coin (dropping)', 'Glass', 'Speech', 'Door')),
    'hoof-road': each('iron shod hoof of a horse strikes a gravel road, one crisp clop', .5, 16, .35, keep=8, like=('Clip-clop', 'Horse', 'Walk, footsteps', 'Thunk', 'Knock'), never=('Coin (dropping)', 'Glass', 'Speech', 'Door')),
    'hoof-snow': each('hoof of a horse presses into crisp packed snow, one short soft crunch', .5, 16, .4, keep=8, like=('Crunch', 'Crushing', 'Walk, footsteps', 'Horse', 'Clip-clop', 'Thump, thud'), never=('Coin (dropping)', 'Glass', 'Speech', 'Door', 'Chewing, mastication', 'Biting')),
    'hoof-board': each('clop of a horseshoe on a wooden stable floor, bright hard woody knock with a short hollow ring, close', .5, 16, .4, keep=5, like=('Clip-clop', 'Horse', 'Walk, footsteps', 'Thunk', 'Knock', 'Wood', 'Thump, thud'), never=('Coin (dropping)', 'Glass', 'Speech', 'Door')),
    'ride-snow': loop('Continuous steady hiss and fine crackle of rubber tyres rolling fast over hard packed snow, heard close to the wheel, even and unbroken, no rhythm, no footsteps, no engine' + FAR, 14, 3, keep=1, like=('Crunch', 'Crushing', 'Vehicle', 'Car', 'Gravel', 'Hiss'), never=('Speech', 'Music', 'Engine', 'Chewing, mastication', 'Walk, footsteps', 'Run')),
    'ride-board': loop('Carriage wheels roll steadily across the timber planks of a long wooden bridge, low hollow rumble with a soft knock at each plank, constant speed, no horse hooves, no engine' + FAR, 14, 3, keep=1, like=('Rattle', 'Vehicle', 'Wood', 'Rumble', 'Knock', 'Train', 'Clickety-clack'), never=('Speech', 'Music', 'Horse', 'Clip-clop', 'Engine')),
    # Hands and goods
    'tools': each('Tools rattling in a wooden toolbox, hammer and chisels', 1.2, 14, 1.1, plain=True, keep=5),
    'lift': each('Picking up a canvas bag, cloth rustle', .7, 16, .5, plain=True, keep=6),
    'set': each('small wooden box put down gently on a wooden table, short soft knock', .6, 7, .4),
    'lock': each('iron key turns in an old padlock, clicks open', 1, 9, .8, keep=4, like=('Chink, clink', 'Tick', 'Clicking', 'Keys jangling', 'Door'), never=('Gunshot, gunfire', 'Cap gun', 'Glass', 'Coin (dropping)', 'Speech')),
    'cargo': one('Heavy wooden crates and a barrel are set down on a ship deck, dull wooden thuds' , 3, 8, most=2.9, keep=3, like=('Wood', 'Thump, thud', 'Knock', 'Thunk', 'Door'), never=('Machine gun', 'Explosion', 'Cap gun', 'Snake', 'Engine', 'Skateboard')),
    'launch': one('A new wooden ship slides down greased timber ways into the lake with a long rumble and a big deep splash' + FAR, 6, 3, most=6.5),
    'thud': each('person lands on a wooden deck after a jump, one dull heavy thud of two boots', .9, 6, .7),
    'map': each('big sheet of thick paper unfolded and smoothed flat on a table', 1.4, 9, 1.2, .03, keep=4, like=('Crumpling, crinkling', 'Rustle', 'Zipper (clothing)', 'Tearing'), never=('Glass', 'Shatter', 'Camera', 'Breaking', 'Coin (dropping)', 'Fire')),
    'stamp': each('wooden seal banged down on paper on a heavy desk, short dull thump', .9, 8, .6, keep=3, like=('Thump, thud', 'Knock', 'Thunk', 'Whack, thwack', 'Wood'), never=('Sneeze', 'Cough', 'Speech', 'Hiccup', 'Telephone bell ringing')),
    'founded': one('A small crowd of villagers cheers and applauds outdoors, happy, no words', 5, 4, most=5.2, keep=2, like=('Applause', 'Cheering', 'Clapping', 'Crowd'), never=('Music', 'Laughter')),
    'clap': one('One person claps their hands five times, outdoors, close, cheerful' + DRY, 2, 4, most=1.9),
    'stomp': one('Boots stamp a quick jig on a wooden floor', 2.4, 7, most=2.3, keep=3, like=('Knock', 'Thunk', 'Walk, footsteps', 'Tap', 'Wood'), never=('Beatboxing', 'Music', 'Speech'))
}


def take(key, i): return RAW / f'{key}.{i}.mp3'


def record(key, i, again):
    s, path = SOUNDS[key], take(key, i)
    if (again or not path.exists()) and s.get('music'):
        eleven.compose(s['text'], s['seconds'], path)
        print('composed', path.name, flush=True)
    elif again or not path.exists():
        eleven.effect(s['text'], s['seconds'], path, s['kind'] == 'loop', .5 if s['kind'] in ('hits', 'each') else .4)
        print('recorded', path.name, flush=True)


def soften(w, head=60, tail=1200):
    head, tail = min(head, len(w) // 4), min(tail, len(w) // 2)
    w = w.copy()
    w[:head] *= np.linspace(0, 1, head)
    w[-tail:] *= np.linspace(1, 0, tail) ** 1.6
    return w


def even(w, level=.7):
    """The same peak for short hits, held back when the body of the sound is dense."""
    r = frames(w, 882)
    body = np.sqrt((np.sort(r)[-max(1, len(r) // 5):] ** 2).mean())
    return w * min(level / max(np.abs(w).max(), 1e-5), .24 / max(body, 1e-5))


def events(w, gap=.14):
    """Stretches of sound with quiet between them, as (loudness, start, end) in samples."""
    n = 220
    r = np.convolve(frames(w, n), np.ones(5) / 5, 'same')
    floor = np.percentile(r, 8)
    live = np.flatnonzero(r > max(r.max() * .02, floor * 1.7))
    if not len(live): return []
    out = [[live[0], live[0]]]
    for i in live[1:]:
        if i - out[-1][1] > gap * RATE / n: out.append([i, i])
        out[-1][1] = i
    return [(float(r[a:b + 1].max()), a * n, (b + 1) * n) for a, b in out if b - a > 3]


def cut(w, most, want, lead):
    """Separate strikes out of one take."""
    found = events(w)
    if not found: return []
    middle = np.median([v for v, _, _ in found])
    found = sorted([e for e in found if e[0] > .3 * middle], key=lambda e: abs(np.log(e[0] / middle)))[:want]
    return [w[max(0, a - int(lead * RATE)):min(b + 900, a + int(most * RATE))] for _, a, b in found]


def single(w, most, lead):
    """The strongest event of a take. A slow sound is not cut in pieces."""
    found = events(w, .2 if most < 1.3 else .5)
    if not found or np.abs(w).max() < .006: return []
    top = max(v for v, _, _ in found)
    _, a, b = next(e for e in found if e[0] > .6 * top)
    return [w[max(0, a - int(lead * RATE)):min(b + 1300, a + int(most * RATE))]]


def trimmed(w, most):
    r = frames(w, 441)
    live = np.flatnonzero(r > r.max() * .012)
    return w[max(0, live[0] * 441 - 300):min(len(w), (live[-1] + 4) * 441)][:int(most * RATE)]


def pitched(w, want):
    """The same sound at another pitch. Its own is the strongest low partial."""
    size = 1 << 20
    s, f = np.abs(np.fft.rfft(w * np.hanning(len(w)), n=size)), np.fft.rfftfreq(size, 1 / RATE)
    low = (f > 70) & (f < 900)
    ratio = want / f[low][s[low].argmax()]
    while ratio > 1.9: ratio /= 2
    while ratio < .53: ratio *= 2
    return np.interp(np.arange(0, len(w) - 1, ratio), np.arange(len(w)), w)


def seamless(w, over=1.6):
    """Lays the end over the beginning, so any recording can go round."""
    n = int(over * RATE)
    t = np.linspace(0, np.pi / 2, n)
    out = w[:-n].copy()
    out[:n] = w[:n] * np.sin(t) + w[-n:] * np.cos(t)
    return out


def rounded(w, corner):
    """Falls away gently above the corner and below the reach of a small speaker. It still goes round."""
    f = np.fft.rfftfreq(len(w), 1 / RATE)
    w = np.fft.irfft(np.fft.rfft(w) / np.sqrt(1 + (f / corner) ** 2) * (f / np.hypot(f, 90)) ** 2, len(w))
    # One loud slap in twenty seconds is heard as a loop. It is held to the rest.
    most = 5 * np.sqrt((w ** 2).mean())
    return most * np.tanh(w / most)


def encode(w, path, quality='5', rate=RATE):
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-map_metadata', '-1',
                    '-ar', str(rate), '-codec:a', 'libmp3lame', '-q:a', quality, str(path)], input=np.asarray(w, np.float32).tobytes(), check=True)


PICKS = GAME / 'tools/audio/picks.json'
def stamp(key): return sum(take(key, i).stat().st_size for i in range(SOUNDS[key]['takes']))


def build(key, all=False):
    """With all, every candidate comes back uncut by any judge, for match.py to choose from."""
    s = SOUNDS[key]
    files = [take(key, i) for i in range(s['takes'])]
    pick = (json.loads(PICKS.read_text()) if PICKS.exists() and s['kind'] != 'tuned' else {}).get(key)
    if all or pick and pick['stamp'] != stamp(key): pick = None
    if 'like' in s and not all and not pick:
        import ears
        def score(f):
            heard = dict(ears.name(f, 521))
            return sum(heard.get(k, 0) for k in s['like']) - sum(heard.get(k, 0) for k in s.get('never', ()))
        rank = sorted(((score(f), f) for f in files), key=lambda e: -e[0])
        print(key.ljust(14), 'takes', [round(v, 2) for v, _ in rank], 'keep', s['keep'])
        files = [f for _, f in rank[:s['keep']]]
    old = [OLD / f'{k}.mp3' for k in s['old']]
    if s['kind'] == 'tuned':
        w, s = pitched(load(take(s['source'], 0), RATE), s['pitch']), {**SOUNDS[s['source']], 'most': s['most']}
        given = [w]
    else: given = None
    if s['kind'] == 'loop':
        if all: return [trimmed(load(f, RATE), 12) for f in files]
        if pick: files = [files[i] for i in pick['keep']]
        w = seamless(trimmed(given[0] if given else load((files + old)[0], RATE), 60))
        if s.get('soft'): w = rounded(w, s['soft'])
        r = frames(w, 4410)
        w *= min(.11 / np.sqrt((r ** 2).mean()), .8 / np.abs(w).max())
        edge = int(.1 * RATE)
        encode(np.concatenate([w[-edge:], w, w[:edge]]), OUT / f'{key}.mp3', '7', 32000)
        return {'loop': [.1, round(.1 + len(w) / RATE, 5)]}
    slices = {'hits': lambda w: cut(w, s['most'], s['want'], s['lead']), 'each': lambda w: single(w, s['most'], s['lead']), 'one': lambda w: [trimmed(w, s['most'])]}[s['kind']]
    parts = [x for w in given or [load(f, RATE) for f in files] for x in slices(w)]
    parts += [trimmed(load(f, RATE), s['most']) for f in old]
    if all: return parts
    if pick: parts = [parts[i] for i in pick['keep']]
    row, spots, at = [np.zeros(int(.05 * RATE))], [], .05
    for x in parts:
        long = len(x) > 1.4 * RATE
        x = even(soften(x, tail=9000 if long else 1500))
        spots.append([round(at, 4), round(len(x) / RATE, 4)])
        row += [x, np.zeros(int(.06 * RATE))]
        at += len(x) / RATE + int(.06 * RATE) / RATE
    encode(np.concatenate(row), OUT / f'{key}.mp3', '6', 32000)
    return {'at': spots}


def main():
    names = [a for a in sys.argv[1:] if not a.startswith('--')]
    todo = names or list(SOUNDS)
    if '--parts' in sys.argv:
        # What match.py listens to: every candidate of every sound, and what it should be.
        there = WORK / 'parts'
        there.mkdir(exist_ok=True)
        def lay(k):
            parts = build(k, True)
            np.savez(there / f'{k}.npz', stamp=stamp(k), text=SOUNDS[k]['text'], keep=SOUNDS[k].get('keep', 1 if SOUNDS[k]['kind'] == 'loop' else 99), **{f'p{i:03}': np.asarray(x, np.float32) for i, x in enumerate(parts)})
        with pool.ThreadPoolExecutor(8) as crew: list(crew.map(lay, [k for k in todo if SOUNDS[k]['kind'] != 'tuned']))
        return
    with pool.ThreadPoolExecutor(3) as crew:
        for task in [crew.submit(record, k, i, '--again' in sys.argv) for k in todo for i in range(SOUNDS[k]['takes'])]: task.result()
    path = OUT / 'index.json'
    index = json.loads(path.read_text()) if path.exists() else {}
    with pool.ThreadPoolExecutor(4) as crew:
        for k, spot in zip(todo, crew.map(build, todo)):
            index[k] = spot
            if 'at' in spot: print(k.ljust(14), len(spot['at']), [d for _, d in spot['at']])
    index = {k: index[k] for k in SOUNDS if k in index and not k.startswith('stone-')}
    for old in OUT.glob('*.mp3'):
        if old.stem not in index: old.unlink()
    path.write_text(json.dumps(index, separators=(',', ':')))
    print(len(index), 'keys', round(sum(f.stat().st_size for f in OUT.glob('*.mp3')) / 1e6, 1), 'MB, spent', eleven.spent)


if __name__ == '__main__':
    main()
