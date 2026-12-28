"""Sound effects. Each key is one small file with all its variants in a row, and public/sound/fx/index.json says where they start.

  python sounds.py [key ...]          record what is missing, then build everything
  python sounds.py --again key ...    record these again

hits  several separate strikes in one take, cut apart at each onset
each  one strike per take, the loudest event of each is kept (n takes)
one   whole takes, trimmed (n takes)
keep and like: of all takes only the best few are used, judged by what YAMNet hears in them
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
def each(text, seconds=1.5, takes=6, most=1.2, lead=.01, **more): return dict(kind='each', text='One single ' + text + ', only once' + DRY, seconds=seconds, takes=takes, most=most, lead=lead, old=(), **more)
def loop(text, seconds=20, takes=1, **more): return dict(kind='loop', text=text, seconds=seconds, takes=takes, old=(), **more)
def kept(*names, most=9): return dict(kind='one', text='', seconds=0, takes=0, old=names, most=most)
def bed(name): return dict(kind='loop', text='', seconds=0, takes=0, old=(name,))


SOUNDS = {
    # On foot
    'step-grass': each('footstep of a leather boot in dry meadow grass, soft crunch and swish', .7, 9, .5),
    'step-forest': each('footstep of a boot on dry leaves and pine needles on the forest ground, soft crunch', .7, 14, .5, keep=9, like=('Crunch', 'Walk, footsteps', 'Rustling leaves', 'Rustle', 'Crumpling, crinkling'), never=('Coin (dropping)', 'Scissors', 'Ratchet, pawl')),
    'step-wood': each('footstep of a heavy leather boot on the hollow thick planks of a wooden pier', .7, 9, .5),
    'step-board': each('footstep of a leather boot on an old creaky wooden floorboard indoors', .7, 9, .55),
    'step-stone': each('footstep of a leather soled boot on a cobblestone street', .7, 9, .45),
    'step-gravel': each('footstep of a boot crunching on small gravel stones', .7, 14, .5, keep=9, like=('Crunch', 'Walk, footsteps', 'Crushing', 'Crumpling, crinkling'), never=('Fart', 'Glass')),
    'step-sand': each('footstep of a boot sinking into damp beach sand, soft and grainy', .7, 8, .5),
    'step-shallow': each('footstep of a boot wading in ankle deep water, small splash', 1, 8, .8),
    # Fighting
    'clash': each('hard sword strike, steel longsword blade against steel blade, sharp impact and metallic ring', 1.5, 8, 1.1),
    'parry': each('sword parry, one blade slides off another blade, bright singing steel ring', 1.8, 6, 1.5),
    'block': each('heavy sword blow stopped dead on a steel crossguard, dull weighty clank', 1.2, 6, .8),
    'flesh': each('dull wet hit of a heavy blade into a big piece of raw meat, deep soft body impact, no metal, no ring', .9, 12, .55, keep=7, like=('Thump, thud', 'Whack, thwack', 'Slap, smack', 'Thunk'), never=('Glass', 'Chink, clink', 'Ding', 'Clang')),
    'gore': one('Sword stab into flesh, gore foley', 1, 5, most=.7),
    'armor': each('sword blow on chainmail over a steel breastplate, clank and rattle of iron rings', 1.2, 6, .9),
    'swing': each('fast light whoosh of a thin stick swung through the air, no impact', .8, 12, .5, .04, keep=7, like=('Whoosh, swoosh, swish',), never=('Plop', 'Cough', 'Glass', 'Ding')),
    'swing-heavy': each('slow heavy whoosh of a big wooden staff swung through the air, deep air movement, no metal', 1.1, 10, .8, .06, keep=5, like=('Whoosh, swoosh, swish',), never=('Glass', 'Chink, clink', 'Ding', 'Clang')),
    'thump': each('body blow, shoulder charge into a man in leather armor, dull heavy thump', 1, 5, .7),
    'collapse': each('armored man falls dead on the forest ground, heavy body thud and gear rattle', 1.8, 5, 1.6),
    'bow-draw': each('slow draw of a wooden longbow, creaking wood and stretching string', 1.6, 4, 1.4, .05),
    'bow-loose': each('arrow shot from a longbow, string snap and fast arrow whoosh flying away', 1.1, 12, .8, keep=6, like=('Arrow', 'Whoosh, swoosh, swish'), never=('Drum kit', 'Drum machine')),
    'arrow-wood': each('arrow hits a thick wooden post, hard thunk with a short quiver of the shaft', 1, 6, .8),
    'arrow-earth': each('arrow hits soft forest ground, short dull thud', .8, 5, .5),
    'arrow-flesh': each('arrow hits a man in a leather coat, short wet thud', .8, 5, .5),
    'arrow-by': each('arrow whooshes past very close to the ear, fast airy fly-by', .9, 10, .6, .05, keep=5, like=('Arrow', 'Whoosh, swoosh, swish'), never=('Plop', 'Cough', 'Groan')),
    'glint': each('single tiny bright metallic glint, thin steel shing of a sharp blade edge catching the light, very short high ring', .8, 6, .6, keep=3),
    'sword-drop': each('steel sword dropped on forest ground, one short clatter of blade and hilt on earth and stones', 1.2, 6, 1),
    'last-blow': each('huge cinematic final sword blow, deep sub bass impact with a heavy blade cutting through armor, slow ringing tail', 2.4, 5, 2.2, keep=2),
    'heartbeat': one('single slow deep human heartbeat, lub dub, muffled, close, no reverb', 1.2, 5, most=1),
    'draw': each('longsword drawn from a leather scabbard, scrape with a soft metallic ring at the end', 1.5, 4, 1.3, .03),
    'sheathe': each('longsword pushed back into a leather scabbard, short scrape ending in a click', 1.3, 4, 1.1, .03),
    # Work
    'axe': each('stroke of a felling axe biting deep into the trunk of a living pine tree, solid woody chop', 1.1, 9, .8),
    'creak': each('loud wooden creak and crack of a tall tree starting to fall, timber splitting', 3.2, 8, 3, .05, keep=4, like=('Creak', 'Crack', 'Wood', 'Squeak'), never=('Liquid', 'Splash, splatter')),
    'treefall': one('A tall pine tree cracks, falls through branches and hits the forest floor with a heavy ground shaking crash' + FAR, 6, 3, most=6.5),
    'split': each('stroke of a maul splitting a dry log on a chopping block, loud crack and two halves falling apart', 1.5, 6, 1.3),
    'pick': each('stroke of an iron pickaxe on hard rock, sharp clink and a few small stones falling', 1.2, 8, .9),
    'dig': each('stroke of a shovel cutting into earth and lifting soil', 1.4, 6, 1.2, .02),
    'pour': each('load of loose soil and small stones dropped off a shovel onto the ground', 1.4, 5, 1.3, .02),
    'rockfall': one('Rocks break loose and tumble down inside a stone tunnel, rubble settling' + FAR, 4, 2, most=4),
    'hammer': each('hammer blow on an iron nail in an oak plank', .8, 8, .55),
    'saw': each('long stroke of a hand saw through a wooden plank', 1.3, 6, 1.1, .03),
    # Ships
    'cannon-near': one('One single shot of a huge eighteenth century naval cannon fired on deck right next to the listener, violent sharp crack, deep chest-hitting boom, then a long rolling echo over open water, no voices, no music', 5, 4, most=5.5),
    'cannon-far': one('One single distant cannon shot from a warship a kilometre away across a lake, soft low boom with a long rolling echo from the hills, no voices, no music', 6, 3, most=6),
    'ball-splash': one('A heavy cannonball hits deep water close by, sharp slap, tall column of water rises and rains back down' + FAR, 3.5, 3, most=3.5),
    'ball-by': each('cannonball flies past close overhead, low ripping whoosh with doppler', 1.5, 4, 1.3, .1),
    'hull-hit': one('A cannonball smashes through the thick oak hull of a wooden ship, massive splintering impact, planks and debris falling, no voices, no music', 3, 4, most=3),
    'mast-crack': one('The tall wooden mast of a sailing ship cracks, splits and crashes down on the deck with ropes and canvas, no voices, no music', 5, 2, most=5),
    'bolt': each('shot of a large ship mounted ballista, heavy wooden thump and thrum of thick rope', 1.5, 5, 1.3),
    'sail': one('A big canvas sail is let go, drops, flaps once and fills with wind with a deep soft boom, ropes creak, no voices, no music', 4, 3, most=4),
    'furl': one('A heavy canvas sail is hauled in and gathered by hand, cloth rustle, ropes running through wooden blocks, no voices, no music', 4, 2, most=4),
    'rope': each('pull of a thick hemp rope through a wooden pulley block, creak and squeak', 1.6, 6, 1.5, .04),
    'anchor-drop': one('An iron anchor is let go from a wooden ship, chain and rope rattle out fast, then a big splash, no voices, no music', 5, 2, most=5),
    'anchor-raise': one('A wooden capstan turns with steady pawl clicks as an anchor rope is wound in, dripping water, no voices, no music', 5, 2, most=5),
    'groan': each('low slow groan of the oak timbers of an old sailing ship rolling in a swell', 2.8, 6, 2.6, .1),
    'luff': one('A slack canvas sail flaps and snaps in the wind three times, ropes slapping, no voices, no music', 3, 2, most=3),
    'grapple': one('An iron grappling hook flies and bites into a wooden ship rail, rope pulls tight and creaks, no voices, no music', 3, 2, most=3),
    'run-aground': one('The keel of a wooden boat grinds onto a gravel shoal and stops with a groan of timber, no voices, no music', 4, 2, most=4),
    'pipe': one('A boatswain pipe, naval bosun whistle call, two clear notes rising then falling, heard on deck in open air, no voices, no music', 2.5, 3, most=2.6),
    'quarters': one('A single field snare drum beats a fast urgent roll call to battle stations on the deck of a wooden ship, no voices', 4, 2, most=4.2),
    'cheer': one('A crew of fifteen men on a wooden ship cheer once together, hearty, open air, no words, no music', 3, 3, most=3.2),
    'heave': one('A crew of ten men on a wooden ship grunt together as they haul a heavy rope, two pulls, open air, no words, no music', 4, 2, most=4),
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
    'cloth': each('short rustle of a heavy wool cloak and leather straps as a man turns', 1, 6, .8, .03),
    'splash': each('splash of a swimming arm entering deep lake water', 1.2, 6, 1.1),
    'plunge': one('A man dives into deep water, big splash then bubbles, no voices, no music', 3, 2, most=3),
    'bubbles': each('burst of air bubbles heard under water', 1.4, 4, 1.3, .03),
    'fish': each('small fish jumps and lands on a calm lake', 1, 5, .9),
    # Living things and weather
    'gull': one('Herring gulls crying at the seaside, loud long laughing seagull calls, kee-ow kee-ow, ocean birds' + FAR, 3, 12, most=2.9, keep=6, like=('Bird'), never=('Dog', 'Bark')),
    'songbird': one('One small songbird sings one short sweet phrase in a quiet pine forest' + FAR, 2.4, 10, most=2.4),
    'raven': one('A big black raven caws, deep hoarse kraa kraa, corvid bird call in the mountains' + FAR, 2, 10, most=1.9, keep=5, like=('Crow', 'Caw', 'Bird'), never=('Pig', 'Oink')),
    'woodpecker': one('Great spotted woodpecker drumming on a tree trunk in a spring forest, rapid wooden knocking burst, birds far away' + FAR, 2.4, 8, most=2, keep=4, like=('Knock', 'Tap', 'Wood', 'Bird'), never=('Frog', 'Croak')),
    'owl': one('A tawny owl hoots once in a dark quiet forest, soft echo' + FAR, 4, 3, most=4.5),
    'eagle': one('A bald eagle calls once: a weak high piping whistling chatter of quick descending chirps, over a wide lake' + FAR, 4, 3, most=4),
    'heron': one('A great blue heron gives one or two harsh deep croaks, fraaank, as it takes off' + DRY, 3, 3, most=2.6),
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
    'loon': one('One lonely loon call over a still misty lake, long echo' + FAR, 5, 3, old=('loon',), most=5.5),
    'wolf': one('A real grey wolf howls once, long and mournful, far away in a mountain valley at night' + FAR, 6, 3, most=6.5),
    'thunder-near': one('A lightning bolt strikes close by, violent dry crack then a deep long rolling thunder, no rain, no voices, no music', 7, 3, most=7.5),
    'thunder-far': one('Distant thunder, a soft crack followed by long rolling rumbles over far hills, natural recording, no rain, no voices, no music', 8, 4, most=8.5),
    # Beds
    'shore': loop('Small calm waves rolling onto a pebble shore of a big lake, slow and regular, gentle fizz of water running back over the stones' + FAR, 24),
    'lap': loop('Small lake waves lapping gently against a wooden boat hull and pier posts, close, calm' + FAR),
    'wash': loop('Fast rushing water along the hull of a sailing ship at full speed, bow wave hiss and foam, steady' + FAR),
    'bow': bed('bowwave'),
    'timbers': loop('Below deck of an old wooden sailing ship under way, slow regular creaking of timber beams, soft water behind the planks' + FAR, 24),
    'rigging': loop('On the deck of a sailing ship in a steady breeze, ropes tapping on the wooden mast, light flutter of canvas, soft wind' + FAR),
    'gale': loop('Strong gale wind howling through the rigging of a sailing ship, canvas straining, steady' + FAR),
    'squall': bed('squall'),
    'swell': loop('Heavy storm waves on open water, big swells breaking and hissing, steady, no thunder' + FAR),
    'rain': loop('Steady rain in a forest, raindrops on leaves and grass, natural, no thunder' + FAR, 20, 3, keep=1, like=('Rain', 'Rain on surface', 'Raindrop'), never=('Frying (food)', 'Sizzle')),
    'rain-canvas': loop('Raindrops drumming on a canvas tent, steady heavy rain, close, no thunder' + FAR, 20, 4, keep=1, like=('Rain', 'Rain on surface', 'Raindrop'), never=('Train', 'Vehicle')),
    'rain-water': loop('Steady rain falling on the open surface of a lake, fine hiss with many small drops, no thunder' + FAR),
    'rain-roof': loop('Rain on a roof heard from indoors, cosy steady raindrops, no thunder' + FAR, 20, 4, keep=1, like=('Rain', 'Rain on surface', 'Raindrop'), never=('Engine', 'Vehicle')),
    'pines': loop('Gentle wind in tall pine trees, soft airy needles hiss that swells and falls slowly, no birds' + FAR),
    'canopy': loop('Strong wind moving in slow waves through the tops of a large pine forest, low branches creaking softly, no birds' + FAR),
    'birds': loop('Forest dawn chorus in a northern pine wood, many small songbirds near and far, gentle and natural' + FAR, 24),
    'night': loop('Quiet summer night in a forest clearing, gentle chorus of crickets and katydids in the distance, still air' + FAR, 24),
    'crickets': loop('Crickets at night in tall meadow grass, steady soft chirping' + FAR),
    'frogs': loop('Pond frogs croaking at night in a reed marsh, near and far, steady' + FAR, 24),
    'harbour': loop('Old wooden harbour by day, ropes creak on moored boats, soft water, distant hammering, a few far gulls, far murmur of workers without words' + FAR, 24),
    'dockyard': loop('Wooden shipyard by day, a few men work far apart with mallets and hand saws, planks knocking, soft water' + FAR, 24),
    'market': bed('market'),
    'tavern': loop('Inside a warm old wooden tavern, murmur of about twenty people talking without clear words, mugs on tables, soft laughter, no music, field recording', 24),
    'forge': loop('Medieval blacksmith workshop, hammer striking glowing iron on an anvil every two seconds, crackling coal fire behind' + FAR, 24),
    'fire': loop('Small wood fire in a stone fireplace, soft flames with irregular gentle crackles and pops, close' + FAR),
    'bonfire': loop('Large campfire outdoors, deep low flame roar with crackles and pops, steady' + FAR),
    'deep': loop('Hydrophone recording in a quiet lake, muffled water movement, small air bubbles rising now and then, no tones' + FAR),
    'hollow': loop('Low wind blowing softly through a big cave, dark natural cave ambience, no tones, no machines' + FAR, 20, 4, keep=1, like=('Wind', 'Wind noise (microphone)', 'Cave'), never=('Music', 'Power tool', 'Drill')),
    'drip': loop('Inside a narrow rock tunnel, single water drops with long cave echo, very faint air draught' + FAR),
    'row': bed('row'),
    # Fishing, crafts and signs of success
    'strike': one('A wooden fishing rod bends hard as a big fish bites, line whips tight and slices the water' + DRY, 2, 2, most=1.6),
    'catch': kept('catch'), 'landed': kept('landed'),
    'plop': each('small stone dropped into calm water, soft plop', .9, 5, .7),
    'snap': each('snap of a thin taut line breaking, tiny dry crack', .6, 5, .4),
    'pluck': each('handful of berries picked off a leafy bush, leaf rustle', .9, 5, .7, .03),
    'reel': each('short turn of a wooden fishing reel, quick soft wooden ticks', 1.2, 5, 1.1, .03),
    'rotary': one('A hand cranked iron rock drill grinds into stone for two turns, gears ratchet, gravel falls' + DRY, 2.5, 2, most=2.3),
    'haul': each('heavy sack and a wooden crate set down on a wooden deck', 1.2, 6, 1),
    'food': each('bite of crusty bread and a few chews', 1.4, 4, 1.3, .02),
    'toll': one('One single slow strike of a deep iron bell, solemn, long decay, no voices, no music', 4, 2, most=4.5),
    'success': one('A small brass hand bell rung once, warm and bright, followed by a soft wooden knock' + DRY, 2.5, 2, most=2.6),
    'shatter': kept('shatter'),
    # The wonders
    'falls': loop('Standing close to a broad forest waterfall about eight metres high, steady rushing water, natural' + FAR, 24, 3, keep=1, like=('Waterfall', 'Stream', 'Water'), never=('Vehicle', 'Train', 'Engine')),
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
    'glass-open': each('brass telescope pulled open, smooth metal tubes slide and click', 1, 4, .8, .02),
    'glass-shut': each('brass telescope pushed shut, metal tubes slide together and click', .9, 4, .7, .02),
    'slap': each('beaver slaps its flat tail on calm lake water, sharp loud smack and splash', 1.3, 6, 1.1, like=('Splash, splatter', 'Slap, smack', 'Water'), keep=4),
    'huff': each('big black bear huffs and blows a warning through its nose, deep and close', 1.6, 6, 1.4),
    'bear': one('Big black bear stands up and gives one long deep moaning growl, close by, at night' + DRY, 2.6, 3, most=2.6),
    'clatter': one('Wooden barrel lid falls off and a few crates and tin cups tumble onto packed earth, short clatter' + DRY, 2, 3, most=2.2),
    'moose': one('Moose cow calls across a lake at dusk, long nasal moan, far away echo' + FAR, 4, 3, most=4.5),
    'hiss': each('small animal hisses and stamps its feet on dry leaves', 1.2, 4, 1),
    'lantern': one('Paper lantern lit and let go on water, soft flame puff, gentle ripple, a tiny warm chime' + DRY, 2.5, 2, most=2.6),
    'card': each('playing card laid down on a wooden table with a light snap', .6, 8, .4),
    'shuffle': one('Deck of thick old playing cards shuffled and squared on a wooden table' + DRY, 2.4, 3, most=2.4),
    'cardslap': each('playing card slapped down hard on an oak tavern table with a flat hand, firm thump', .8, 6, .6),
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
    'steamer': loop('Huge bonfire roars and crackles, loud wood fire', 22, 3, keep=1, like=('Fire', 'Crackle'), never=('Rain', 'Thunder')),
    'paddles': loop('Old steamboat goes past close by, slow steady paddle wheel thrashing the water, low steam engine beat, no voices' + FAR, 20),
    'steam-whistle': one('One long low lonely steam whistle of an old steamboat far out on a lake at night, long echo, no voices' + FAR, 5, 3, most=5),
    'aww': one('Crowd says aww in disappointment', 2.4, 6, most=2.4, like=('Groan', 'Crowd', 'Sigh'), never=('Singing', 'Music'), keep=2),
    'applause': one('Audience applause and cheering, outdoors, short', 4, 5, most=4, like=('Applause', 'Clapping', 'Cheering'), never=('Music',), keep=2),
    'whistle': one('Town guard blows an old brass pea whistle hard, two short blasts, street echo' + FAR, 1.8, 3, most=1.8),
    'snatch': each('leather purse of coins snatched off a belt, quick cloth rip and jingle', .9, 6, .8, like=('Coin (dropping)', 'Jingle', 'Rattle'), never=('Glass', 'Speech', 'Ratchet, pawl'), keep=3),
    'mark': one('One bright struck harbour buoy bell with a small splash, clean and quick' + FAR, 1.8, 3, most=1.8),
    'wings': one('Pigeons take off, wings flapping', 1.6, 6, most=1.4, like=('Bird flight, flapping wings', 'Pigeon, dove', 'Bird'), keep=3),
    'splutter': one('Short burst of an aerosol spray can', 1, 5, most=.8, like=('Spray',), never=('Fart', 'Speech'), keep=2),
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
    'hum0': bed('hum0'), 'hum1': bed('hum1'), 'hum2': bed('hum2'),
    'note0': kept('note0'), 'note1': kept('note1'), 'note2': kept('note2'), 'note3': kept('note3'),
    # The Manitou Islands. These come out of isle.py.
    **{f'isle-{k}': kept(*[f'isle-{k}{i}' for i in range(n)], most=13) for k, n in dict(kettle=3, oldman=3, fiddler=2, miner=2, caller=3, howl=3, breath=3, squelch=6, name=3).items()},
    'isle-organ': bed('isle-organ'),
    'treasure': one('Iron spade hits the wooden lid of a buried chest, dirt is brushed off, old lid creaks open, coins shift' + DRY, 4, 3, most=4.2)
}


def take(key, i): return RAW / f'{key}.{i}.mp3'


def record(key, i, again):
    s, path = SOUNDS[key], take(key, i)
    if again or not path.exists():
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


def seamless(w, over=1.6):
    """Lays the end over the beginning, so any recording can go round."""
    n = int(over * RATE)
    t = np.linspace(0, np.pi / 2, n)
    out = w[:-n].copy()
    out[:n] = w[:n] * np.sin(t) + w[-n:] * np.cos(t)
    return out


def encode(w, path, quality='5', rate=RATE):
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-map_metadata', '-1',
                    '-ar', str(rate), '-codec:a', 'libmp3lame', '-q:a', quality, str(path)], input=np.asarray(w, np.float32).tobytes(), check=True)


def build(key):
    s = SOUNDS[key]
    files = [take(key, i) for i in range(s['takes'])]
    if 'like' in s:
        import ears
        def score(f):
            heard = dict(ears.name(f, 521))
            return sum(heard.get(k, 0) for k in s['like']) - sum(heard.get(k, 0) for k in s.get('never', ()))
        rank = sorted(((score(f), f) for f in files), key=lambda e: -e[0])
        print(key.ljust(14), 'takes', [round(v, 2) for v, _ in rank], 'keep', s['keep'])
        files = [f for _, f in rank[:s['keep']]]
    old = [OLD / f'{k}.mp3' for k in s['old']]
    if s['kind'] == 'loop':
        w = seamless(trimmed(load((files + old)[0], RATE), 60))
        r = frames(w, 4410)
        w *= min(.11 / np.sqrt((r ** 2).mean()), .8 / np.abs(w).max())
        edge = int(.1 * RATE)
        encode(np.concatenate([w[-edge:], w, w[:edge]]), OUT / f'{key}.mp3', '7', 32000)
        return {'loop': [.1, round(.1 + len(w) / RATE, 5)]}
    slices = {'hits': lambda w: cut(w, s['most'], s['want'], s['lead']), 'each': lambda w: single(w, s['most'], s['lead']), 'one': lambda w: [trimmed(w, s['most'])]}[s['kind']]
    parts = [x for f in files for x in slices(load(f, RATE))]
    parts += [trimmed(load(f, RATE), s['most']) for f in old]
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
    with pool.ThreadPoolExecutor(3) as crew:
        for task in [crew.submit(record, k, i, '--again' in sys.argv) for k in todo for i in range(SOUNDS[k]['takes'])]: task.result()
    path = OUT / 'index.json'
    index = json.loads(path.read_text()) if path.exists() else {}
    with pool.ThreadPoolExecutor(4) as crew:
        for k, spot in zip(todo, crew.map(build, todo)):
            index[k] = spot
            if 'at' in spot: print(k.ljust(14), len(spot['at']), [d for _, d in spot['at']])
    index = {k: index[k] for k in SOUNDS if k in index}
    for old in OUT.glob('*.mp3'):
        if old.stem not in SOUNDS: old.unlink()
    path.write_text(json.dumps(index, separators=(',', ':')))
    print(len(index), 'keys', round(sum(f.stat().st_size for f in OUT.glob('*.mp3')) / 1e6, 1), 'MB, spent', eleven.spent)


if __name__ == '__main__':
    main()
