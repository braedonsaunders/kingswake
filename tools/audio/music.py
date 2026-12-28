"""The score. Everything is written around D so that any two tracks can be laid over each other for a few seconds.

  python music.py [name ...]     compose what is missing and build public/sound/music
  python music.py --again name   compose these again
"""
import concurrent.futures as pool, json, subprocess, sys
import numpy as np
import eleven
from eleven import GAME, WORK
from hear import db

RAW, OUT, OLD, RATE = WORK / 'music', GAME / 'public/sound/music', WORK / 'original', 44100
STYLE = ('Instrumental score for a historical seafaring game set around a cold northern lake. Orchestral folk with early music instruments, '
         'recorded in a warm wooden hall, natural and restrained, no synthesizers, no modern drum kit, no lead vocals, no lyrics. ')
CALM = 'Unhurried, plenty of silence between phrases, never sentimental, begins and ends very quietly. '

SCORE = {
    # name: seconds, LUFS, text
    'reeds': (150, -19, CALM + 'D dorian, 66 bpm, 3/4. A lone low whistle over a softly plucked lute and a quiet viola da gamba drone. Morning mist on the water.'),
    'longshore': (150, -19, CALM + 'D dorian, 72 bpm, 4/4. Viola da gamba melody with lute and a small bowed string group answering. Walking along an empty shore, curious and hopeful.'),
    'meadow': (135, -19, CALM + 'D mixolydian, 84 bpm, 6/8. Soft hurdy-gurdy drone, fiddle and harp trade a simple folk tune, a light frame drum joins halfway. Warm sun in a clearing.'),
    'embers': (150, -20, CALM + 'Night music. D minor, 56 bpm. Solo viola da gamba very close, distant wordless low choir, a few harp notes. A small fire in a large dark forest.'),
    'stars': (135, -20, CALM + 'Night music. D dorian, 60 bpm. Slow high string harmonics, psaltery and a breathy wooden flute. Stars reflected on a still lake.'),
    'leeward': (150, -18, 'D dorian, 104 bpm, 6/8. Sailing with a fair wind: hurdy-gurdy, fiddle and low whistle carry a lively folk melody over frame drum and strings, broadening into a proud full theme and settling again. Begins and ends softly.'),
    'farwater': (150, -18, 'D mixolydian, 80 bpm, 4/4. Wide open water: broad string melody, French horn far away, lute ostinato, soft frame drum pulse, wordless choir entering once like a horizon. Begins and ends softly.'),
    'gale': (120, -17, 'D minor, 96 bpm, 6/8. A storm at sea: churning low strings, bass drum like waves, hurdy-gurdy growl, urgent fiddle figures, low choir swells. Dangerous but not heroic. Strong pulse all the way through.'),
    'crownless': (135, -19, 'D dorian, 63 bpm, 4/4. A great hall without a king: portative organ, sackbuts and viols in a slow processional, restrained wordless choir, a single field drum. Dignified and uneasy. Begins and ends quietly.'),
    'watchfire': (96, -20, 'D phrygian over a constant D, 76 bpm. Suspense without a melody: low bowed drone, slow heartbeat on a frame drum, col legno strings, a scraping hurdy-gurdy note now and then. Someone is watching from the trees. Even intensity from start to end.'),
    'powder': (120, -16, 'D minor, clear D minor tonality throughout, 132 bpm, 4/4. Sea battle: driving frame drums and field drum, fast cello and viola ostinato on D, hurdy-gurdy riff, short sackbut accents. No whistles, no sirens, no sliding notes. Relentless, full energy from the first bar to the last, no slow introduction and no fade out.'),
    'broadside': (135, -15.5, 'D minor, 126 bpm, 6/8. Battle against a great warship: massive low drums, full string section, horns and sackbuts, wordless male choir chanting short syllables, hurdy-gurdy lead. Epic, grim, full energy from the first bar to the last, no slow introduction and no fade out.'),
    'bramble': (110, -16, 'D minor, 138 bpm, 4/4. A sword fight in the forest: quick hand drums and wooden sticks, aggressive fiddle and viola da gamba figures, short lute strums, no brass. Tense, close and raw, full energy from the first bar to the last, no slow introduction and no fade out.'),
    'alehouse': (110, -18, 'A small folk band playing live in a village tavern: fiddle, wooden flute, lute and a hand drum, a cheerful jig in D major, 112 bpm, 6/8, slightly rough and human, dry room sound. No singing, no crowd, no applause.'),
    'lastcup': (120, -19, 'Two musicians playing late at night in a village tavern: hurdy-gurdy and lute, a slow bittersweet waltz in D dorian, 88 bpm, 3/4, intimate dry room sound. No singing, no crowd, no applause.'),
    # At the wonders
    'nipissing': (165, -16, 'A folk band playing live on an outdoor stage by a lake on midsummer night: two fiddles in harmony, stomping foot, lute, upright bowed bass, hand drums, a joyful fast reel in D major, 118 bpm, 4/4, that everybody dances to. Builds twice, drops to one fiddle and stomps, and comes back even bigger. Warm, human, a little wild. No crowd noise, no applause.'),
    'lanterns': (150, -18, 'The same folk band late at night on the outdoor stage: a slow waltz in D major, 84 bpm, 3/4, one fiddle sings the tune, a second answers, lute and low bowed bass, wordless humming choir joins softly at the end. Hundreds of paper lanterns drift on the water. Tender and hopeful, not sad.'),
    'whitecity': (165, -20, CALM + 'D lydian, 60 bpm. A hidden white city inside a ring of cliffs: harp, glass bells and a very soft wordless treble choir with long stone echo, a solo viol. Wonder, safety, great age. Night and a tree full of small lights.'),
    'marshlight': (140, -21, CALM + 'D dorian, 58 bpm. Following a small blue light across a marsh at night: psaltery, glass harmonica, soft low flute, single harp notes that ask a question and answer it. Curious, enchanting, a little mischievous, never frightening.'),
    'relieved': (140, -21, CALM + 'D minor turning to D major at the very end. An old soldier\'s tune for one solo fiddle, slow air, with a far away field drum barely touched. A ruined fort in fog, long after. Dignified and gentle.'),
    'ironheart': (120, -21, 'D phrygian over a constant low D, 50 bpm. Deep inside an old volcano: huge soft frame drum like a heartbeat, bowed cymbal glow, low wordless male choir breathing, one glass bell. Awe, not horror. Even intensity.'),
    'wing': (165, -18, 'D mixolydian, 76 bpm, 4/4. Flying slowly over an immense lake in a silent balloon: strings open wide from one held note, low whistle melody, harp, French horn far below, wordless choir like sunlight. Broad, breathtaking, joyful. Begins quietly, opens fully after thirty seconds, ends quietly.'),
    'cards': (130, -20, 'Light-footed tavern music for a game of cards: plucked viola da gamba, lute and a small finger drum trade short sly phrases in D dorian, 96 bpm, 4/4, dry room sound, playful, a little suspicious. No singing, no crowd.'),
    'chase': (100, -17, 'Comic chase through the streets of an old harbour town: a breakneck fiddle reel in D mixolydian, 160 bpm, 2/4, with plucked viols on the off beat, spoons, a tin whistle that keeps getting away and a stamping foot. Mischievous, breathless, funny, never dangerous. Full energy from the first bar to the last, no slow introduction.'),
    'bench': (140, -21, CALM + 'D mixolydian, 54 bpm. Sitting on a bench at the end of a dock with nothing to do: one harp and one lute, very close and very soft, leave long gaps; a low whistle far across the water answers twice. Contented, sunlit, slightly wistful.'),
    'fair': (130, -19, 'A small outdoor band at a summer archery contest by a lake: pipe and tabor, hurdy-gurdy, lute and tambourine play a bright strutting dance in D major, 104 bpm, 4/4, a little out of breath and very pleased with itself. No singing, no crowd.'),
    'tune-road': (48, -18, 'Solo lute, one player close and dry: a cheerful walking tune in D mixolydian, 100 bpm, with a clear beginning and a clear final chord.'),
    'tune-lake': (52, -18, 'Solo lute, one player close and dry: a slow beautiful air in D dorian, 66 bpm, with a clear beginning and a clear final chord.'),
    'tune-reel': (44, -17, 'Solo lute, one player close and dry: a fast cheeky dance tune in D major, 126 bpm, with a clear beginning and a clear final chord.'),
    'brigade': (150, -18, 'ALONE:A group of eight voyageurs, men and women, singing outdoors by a campfire, unaccompanied except foot stomps, spoon taps and one fiddle: the traditional French Canadian paddling song En roulant ma boule, one leader calls and everybody answers, steady paddling beat 100 bpm, rough, warm, joyful voices, natural outdoor sound. No studio production, no applause.'),
    # More of the ordinary day, so that an evening's play does not come round twice
    'goldleaf': (150, -19, CALM + 'D dorian, 70 bpm, 3/4. Autumn wood of red and gold maples: solo cello and lute, a wooden flute like a falling leaf, soft strings underneath. Nostalgic, golden, never sad.'),
    'firstlight': (150, -19, CALM + 'D lydian, 58 bpm. Dawn over a great lake: one long held string note, then harp, French horn and flutes add light little by little until a quiet broad melody stands there. Hopeful.'),
    'clay': (140, -19, 'D mixolydian, 88 bpm, 6/8. Farms on a wide clay plain, sheep and stubble: fiddle, dulcimer and a wooden flute play an easy neighbourly tune over plucked bass and soft hand drum. Warm, a little humorous. Begins and ends softly.'),
    'raindrops': (150, -20, CALM + 'D dorian, 62 bpm. A rainy afternoon by the window: plucked harp and psaltery fall like drops, a warm low viola melody, a breath of clarinet. Cosy and thoughtful.'),
    'northwater': (150, -20, CALM + 'Night music on open water. D minor, 54 bpm. Low strings like a slow swell, a distant solo horn, wordless alto hum far away, single harp notes for the stars. Vast and safe.'),
    'hearth': (140, -20, CALM + 'D major, 60 bpm, 3/4. Evening at home in a small wooden town: lute and viola da gamba play a lullaby, a second lute answers, soft low strings. Tender and content.'),
    'shoals': (150, -18, 'D dorian, 92 bpm, 7/8. Sailing between a hundred small islands: pizzicato strings and lute in a curious circling pattern, low whistle and oboe take turns, light frame drum. Adventurous, sly, open. Begins and ends softly.'),
    'slowfreight': (150, -18, 'D mixolydian, 76 bpm, 4/4. A heavy loaded barge under a lazy breeze: low bowed bass and concertina sway back and forth, fiddle hums a work tune, a wooden block knocks like a boom. Unhurried, good natured. Begins and ends softly.'),
    'paddlewheel': (145, -18, 'D mixolydian, 108 bpm, 4/4. An 1890s paddle steamer on a bright day: steady chugging rhythm from low strings, brushes on a wooden box and plucked bass, clarinet, fiddle and cornet trade a proud cheerful tune. Period parlour orchestra, acoustic. Begins and ends softly.'),
    'quayside': (145, -18, 'D major, 96 bpm, 2/4. A harbour town in the morning, carts and barrels: fiddle, wooden flute, lute and tambour play a busy friendly tune that stops to chat and goes on. Light, sunny, bustling. Begins and ends softly.'),
    'lanes': (145, -19, CALM + 'D dorian, 80 bpm, 3/4. Strolling through crooked lanes past lit windows: hurdy-gurdy very soft, lute, a clarinet that seems to know a secret. Charming, slightly mysterious.'),
    'raise': (145, -18, 'D mixolydian, 100 bpm, 4/4. Raising the first houses of a new town together: hand drums and wooden taps like hammers, strings in a hopeful rising pattern, fiddle and horn share a broad tune that grows prouder each time. Industrious, warm. Begins and ends softly.'),
    # Second and third pieces for whatever used to have only one
    'squall': (130, -17, 'D minor, 116 bpm, 3/4. A squall racing over a shallow lake, seen from the helm of a small ship: rolling frame drums, cellos in fast waves, fiddle and hurdy-gurdy fight upward against falling horns, short breathless lulls, then the next gust. Exciting and dangerous but never hopeless, no sound effects. Settles at the end.'),
    'greywater': (120, -20, 'D minor over a constant D, 66 bpm. Two ships watching each other through haze: a low sackbut asks a short question again and again, plucked bass strings, dry field drum far away, a high string note that never resolves. Patient suspense, no melody, no climax. Begins and ends softly.'),
    'footprints': (115, -20, 'D phrygian over a constant D, 82 bpm. Something moved between the pine trees: soft fingertips on a frame drum, viola da gamba harmonics, pizzicato steps that stop whenever one listens, a low flute breath. Alert, sly, dark but not horror. Begins and ends softly.'),
    'grapeshot': (130, -16, 'D minor, 144 bpm, 4/4. A fast sea fight between two nimble cutters: field drum and wooden sticks, racing lute and fiddle ostinato, horns call from ship to ship, a bold swashbuckling tune in the middle. Daring, quick, high spirits under fire. No sound effects.'),
    'crosswake': (130, -16, 'D dorian, 120 bpm, 6/8. Sea battle with the wind behind you: hurdy-gurdy and low strings drive a hard jig, big frame drums, sackbuts hammer the off-beats, fiddle carries a fierce folk melody that returns higher each time. No sound effects.'),
    'thicket': (115, -16, 'D phrygian, 128 bpm, 7/8. A scuffle with raiders among trees: hand drums, clacking wood, snarling hurdy-gurdy, a quick viola da gamba figure passed around, sudden stops and leaps. Rough, a little comic, dangerous. No sound effects.'),
    'leviathan': (140, -15.5, 'D minor, 112 bpm, 4/4. Broadsides against the largest ship on the lake: slow enormous drums under fast strings, sackbuts and horns in a dark chorale, wordless low choir, then the fiddle breaks through with a defiant tune in D major before the dark returns. Epic, no sound effects.'),
    'audience': (135, -19, 'D dorian, 72 bpm, 3/4. Waiting to be received at an old court: a stately pavane for viols, lute and recorder, a small dry drum, politely ornamented, with one musician who keeps adding a slightly rude extra note. Elegant, dry wit. Begins and ends softly.'),
    'longtable': (115, -18, 'A small folk band playing live in a village tavern: two fiddles, concertina, lute and stamping feet, a rolling reel in D mixolydian, 112 bpm, that everybody in the room knows by heart. Hearty, warm, slightly out of breath. Close wooden room, instruments only.'),
    'whitecaps': (145, -18, 'D mixolydian, 112 bpm, 4/4. A fast schooner on a bright windy morning: running lute and dulcimer, fiddle and whistle throw a sparkling tune back and forth over broad strings, frame drum like a bow hitting short waves. Free, joyful, big sky. Begins and ends softly.'),
    'heronry': (145, -20, CALM + 'D dorian, 60 bpm, 4/4. A bay of reeds with one heron standing in it: solo clarinet in its low register, harp, a few plucked viola da gamba notes, long rests in which nothing moves. Still, green, quietly amused.'),
    'greatpines': (150, -19, CALM + 'D mixolydian, 64 bpm, 3/4. Walking under very old white pines on pink granite: warm low strings, French horn, a wooden flute answered from far off by another, soft harp. Tall, resinous, noble, unhurried.'),
    'moonpath': (145, -20, CALM + 'Night music. D lydian, 56 bpm, 3/4. The moon lays a road across a flat calm lake: celesta-like psaltery, harp, a warm solo cello far below, one breath of wordless choir near the end. Clear, wide awake, happy to be alone.'),
    'scales': (135, -18, 'D major, 92 bpm, 6/8. A market where everybody is sure they got the better bargain: lute and pizzicato strings haggle in short phrases, a bassoon disagrees, tambourine, wooden flute laughs. Nimble, sunny, sly. Begins and ends softly.'),
    'washing': (95, -17, 'Comic chase through a harbour town: a breakneck jig in D major, 150 bpm, 6/8, fiddle and whistle over plucked bass and tambourine, bassoon stumbling behind, sudden stops as if hiding behind a barrel, then off again. Cheeky, no sound effects.'),
    # Stingers
    'st-victory': (10, -16, 'Short victory fanfare of nine seconds in D major: horns and strings rise over frame drums, hurdy-gurdy flourish, one big final chord that rings out.'),
    'st-landfall': (10, -18, 'Short arrival motif of nine seconds in D mixolydian: fiddle and hurdy-gurdy play one welcoming folk phrase with a frame drum, final open fifth rings out.'),
    'st-battle': (6, -16, 'Very short battle call of five seconds in D minor: two huge drum hits, low strings and sackbuts stab, ends abruptly on a low D.'),
    'st-dread': (7, -18, 'Very short ominous motif of six seconds: low bowed strings slide down to D, soft gong, a cold breath of choir, rings out.'),
    'st-defeat': (11, -18, 'Short lament of ten seconds in D minor, starts at once at full tone: solo viola da gamba plays a slow falling phrase over a warm low string chord, final low D rings out.'),
    'st-seal': (7, -18, 'Very short solemn motif of six seconds in D dorian: portative organ and sackbut chord, one field drum stroke, rings out.'),
}
KEPT = {'wake': -18.5, 'iron': -16.5, 'haven': -19}


def raw(name): return RAW / f'{name}.mp3'


def record(name, again):
    if again or not raw(name).exists():
        seconds, _, text = SCORE[name]
        eleven.compose(text[6:] if text.startswith('ALONE:') else STYLE + text, seconds, raw(name))
        print('composed', name, flush=True)


def build(name):
    source, target = (raw(name), SCORE[name][1]) if name in SCORE else (OLD / f'{name}.mp3', KEPT[name])
    w = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(source), '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
    r = np.sqrt((w[:len(w) // 2205 * 2205].reshape(-1, 4410) ** 2).mean(1))
    live = np.flatnonzero(r > .0018)
    w = w[max(0, live[0] * 2205 - 400):(live[-1] + 3) * 2205]
    short = name.startswith('st-')
    a, b = (200, int(1.2 * RATE)) if short else (1500, int(2.5 * RATE))
    w[:a] *= np.linspace(0, 1, a)[:, None]
    w[-b:] *= np.linspace(1, 0, b)[:, None] ** 1.5
    path = OUT / f'{name}.mp3'
    path.parent.mkdir(parents=True, exist_ok=True)
    listen = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                            input=w.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    loud = float(listen.rsplit('I:', 1)[1].split('LUFS')[0])
    gain = target - loud
    quality = ['-b:a', '80k', '-ac', '1'] if name in ('alehouse', 'lastcup') else ['-q:a', '6.7']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', '-', '-map_metadata', '-1',
                    '-af', f'volume={gain}dB,alimiter=limit=.84:attack=4:release=80:level=false', '-codec:a', 'libmp3lame', *quality, str(path)],
                   input=w.astype(np.float32).tobytes(), check=True)
    return round(len(w) / RATE, 2), round(loud, 1), round(path.stat().st_size / 1e6, 2)


def main():
    names = [a for a in sys.argv[1:] if not a.startswith('--')] or [*SCORE, *KEPT]
    with pool.ThreadPoolExecutor(2) as crew:
        for task in [crew.submit(record, n, '--again' in sys.argv) for n in names if n in SCORE]: task.result()
    path = OUT / 'index.json'
    index = json.loads(path.read_text()) if path.exists() else {}
    for n in names:
        index[n], loud, size = build(n)
        print(n.ljust(14), index[n], 's', loud, 'LUFS', size, 'MB', flush=True)
    path.write_text(json.dumps(index, separators=(',', ':')))
    print('spent', eleven.spent)


if __name__ == '__main__':
    main()
