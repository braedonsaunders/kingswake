"""Records everything that is spoken, listens back to it, and writes public/sound/voice with its index.

  python voices.py            record what is missing or was rewritten, then build
  python voices.py --build    only build from the takes that are there
  python voices.py --check    list the takes that did not match their text
  python voices.py --again a/b c/d    record these again

Takes stay outside the repo. A take is kept while its text, direction and voice stay the same.
"""
import concurrent.futures as pool, difflib, json, re, subprocess, sys, threading
import numpy as np
import eleven, quebec as accent
from eleven import GAME, WORK
from hear import db, frames, load, measure

TAKES, OUT = WORK / 'takes', GAME / 'public/sound/voice'
FRENCH = .2  # the takes the owner approved scored .26 to .60, half of the old ones 0.00
TURNS = 2
_ears, _model = threading.Lock(), None
NUMBERS = dict(zip('0 1 2 3 4 5 6 7 8 9 10 12 20 30'.split(),
                   'zero one two three four five six seven eight nine ten twelve twenty thirty'.split()))


def words(text):
    text = re.sub(r'\d+', lambda m: NUMBERS.get(m[0], m[0]), text.lower().replace('’', "'").replace('-', ' '))
    return re.sub(r'\s+', ' ', re.sub(r"[^a-z0-9 ]", '', text)).strip()


def transcribe(path):
    global _model
    with _ears:
        if _model is None:
            from faster_whisper import WhisperModel
            try: _model = WhisperModel('small.en', device='mps', compute_type='float16')
            except (RuntimeError, ValueError): _model = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
        found, _ = _model.transcribe(load(path), beam_size=1, condition_on_previous_text=False)
        return ' '.join(s.text.strip() for s in found)


def likeness(text, heard):
    a, b = words(text).replace(' ', ''), words(heard).replace(' ', '')
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()


def quebec(clip): return 'Québécois' in clip['direct']


def good(take, text, shout, french=False):
    pace = len(text) / max(take['seconds'] - .6, .3)  # takes end in about half a second of silence
    doubled = len(words(take['heard'])) > 1.45 * len(words(text)) + 3
    # The listener only knows English. Half of what a Québécois says it has never heard before.
    least = .5 if french else .6 if shout or len(text) < 28 else .86
    return take['score'] >= least and 3 < pace < 30 and not doubled and take.get('french', 1) >= FRENCH and take.get('clear', True)


def paths(clip):
    return TAKES / (clip['file'] + '.mp3'), TAKES / (clip['file'] + '.json')


def record(clip, voice, shout, again=False):
    sound, note = paths(clip)
    words_ = clip['direct'] if shout else clip['direct'] + clip['text']  # a cry is written with its tags
    old = json.loads(note.read_text()) if note.exists() else None
    how = accent.recipe(voice) if quebec(clip) else None
    if quebec(clip) and not how:  # no approved voice yet: the old take stays, and nothing is spent
        if old and sound.exists(): return old
        raise RuntimeError('a Québécois without an approved voice (quebec.json)')
    say = lambda turn: accent.spoken(clip['text'], turn, accent.mood(clip['direct']), not shout) if how else words_
    want = {'voice': voice, 'said': say(0)}
    if old and not again and all(old[k] == want[k] for k in want) and sound.exists():
        return old
    best = None
    for turn in range(TURNS if how else 3):
        trial = sound.with_suffix(f'.{turn}.mp3')
        if again or turn or not trial.exists():  # a take left by a stopped run is used
            eleven.speak(voice, say(turn), trial, language='fr' if how else 'en',
                         settings={'stability': 0.} if how else {'stability': .35 if shout and turn == 0 else .5})
        heard = transcribe(trial)
        take = {**want, 'heard': heard, 'score': round(likeness(clip['text'], heard), 3), **measure(trial)}
        take['tries'] = turn + 1
        if how and accent.is_french(clip['text']): take['score'] = 1.  # the first listener knows no French
        if how: take['french'], take['half'], take['clear'] = *accent.french(load(trial)), accent.clear(load(trial, 44100))
        # Among French takes the one that sounds most French wins, as long as its words came through.
        rank = lambda t: (t['score'] >= .5, t['clear'], min(t['french'], .6), t['half']) if how else t['score']
        if best is None or rank(take) > rank(best):
            best = take
            trial.replace(sound)
        else:
            trial.unlink()
        if good(best, clip['text'], shout, quebec(clip)): break
    note.write_text(json.dumps(best))
    return best


def master(source, target, shout, pitch=1):
    """Trims, evens the level between speakers and encodes. Returns the length in seconds."""
    rate = 44100
    raw = load(source, rate)
    chain = 'highpass=f=65'
    # Two people with one actor: a little lower and slower, or higher and quicker. Played at another speed, so nothing is lost.
    if pitch != 1: chain += f',asetrate={round(rate * pitch)},aresample={rate}'
    if db(np.percentile(frames(raw, 1102), 6)) > -52: chain += ',afftdn=nr=12:nf=-42'
    w = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(source), '-af', chain, '-ac', '1', '-ar', str(rate),
                                      '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
    r = frames(w, 441)
    live = np.flatnonzero(r > max(np.percentile(r, 97) * .02, .0012))
    a, b = max(0, live[0] * 441 - 1500), min(len(w), (live[-1] + 1) * 441 + 5300)
    w = w[a:b]
    r = frames(w, 1102)
    level = np.sqrt((r[r > r.max() * .12] ** 2).mean())
    w *= 10 ** ((-17.5 if shout else -19.5) / 20) / level
    top = .84
    w = np.where(np.abs(w) > .6, np.sign(w) * (.6 + (top - .6) * np.tanh((np.abs(w) - .6) / (top - .6))), w)
    w[:300] *= np.linspace(0, 1, 300)
    w[-2600:] *= np.linspace(1, 0, 2600) ** 1.5
    target.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-map_metadata', '-1',
                    '-ar', '24000', '-codec:a', 'libmp3lame', '-q:a', '7', str(target)], input=w.astype(np.float32).tobytes(), check=True)
    return round(len(w) / rate, 2)


def build(script):
    index, keep = {'lines': {}, 'barks': {}}, set()

    def one(clip, shout=False):
        source, target = paths(clip)[0], OUT / (clip['file'] + '.mp3')
        if not source.exists(): return None
        stamp = target.with_suffix('.mp3')
        if not stamp.exists() or stamp.stat().st_mtime < source.stat().st_mtime or '--master' in sys.argv:
            cast = script['cast'][clip['who']]
            return master(source, target, shout, cast[3] if len(cast) > 3 else 1)
        return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(target)],
                                          capture_output=True, text=True).stdout), 2)
    with pool.ThreadPoolExecutor(6) as crew:
        for line, times in [(l, [crew.submit(one, c) for c in l['clips']]) for l in script['lines']]:
            times = [t.result() for t in times]
            if None in times: print('missing', line['id']); continue
            keep.update(OUT / (c['file'] + '.mp3') for c in line['clips'])
            many = len(line['clips']) > 1
            index['lines'][line['key']] = [[c['file'], t, c['who']] + ([c['text']] if many else []) for c, t in zip(line['clips'], times)]
        for cry, t in [(c, crew.submit(one, c, True)) for c in script['barks']]:
            if t.result() is None: print('missing', cry['file']); continue
            keep.add(OUT / (cry['file'] + '.mp3'))
            index['barks'].setdefault(cry['who'], {}).setdefault(cry['event'], []).append([cry['file'], t.result(), cry['text']])
    for old in OUT.rglob('*.mp3'):
        if old not in keep: old.unlink()
    (OUT / 'index.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')))
    print(len(index['lines']), 'lines,', len(script['barks']), 'barks,', round(sum(f.stat().st_size for f in OUT.rglob('*.mp3')) / 1e6, 1), 'MB')


def main():
    script = json.loads(subprocess.run(['node', str(GAME / 'tools/audio/script.mjs'), '--json'], capture_output=True, text=True, check=True).stdout)
    jobs = [(c, False) for l in script['lines'] for c in l['clips']] + [(c, True) for c in script['barks']]
    # A recorded shop file can be shared with a keeper who retains it.
    # Remove superseded requests before choosing one job for each path.
    if '--check' not in sys.argv and '--build' not in sys.argv:
        jobs = [(c, s) for c, s in jobs if not c.get('replaced') and script['cast'][c['who']][0]]
    jobs = list({c['file']: (c, s) for c, s in jobs}.values())  # some takes are used by several people
    # --only <file>: one speaker a line, recorded in that order. Everybody else keeps the take they have.
    if '--only' in sys.argv:
        turn = {n: i for i, n in enumerate(open(sys.argv[sys.argv.index('--only') + 1]).read().splitlines())}
        jobs = sorted((j for j in jobs if j[0]['who'] in turn), key=lambda j: turn[j[0]['who']])
    again = set(sys.argv[sys.argv.index('--again') + 1:]) if '--again' in sys.argv else set()
    if '--check' in sys.argv:
        for clip, shout in jobs:
            note = paths(clip)[1]
            if note.exists() and not good(take := json.loads(note.read_text()), clip['text'], shout, quebec(clip)):
                print(clip['file'], take['score'], take['seconds'], '\n  ', clip['text'], '\n  ', take['heard'])
        return
    if '--build' not in sys.argv:
        done = bad = 0
        with pool.ThreadPoolExecutor(3) as crew:
            tasks = {crew.submit(record, c, script['cast'][c['who']][0], s, c['file'] in again): (c, s) for c, s in jobs if not again or c['file'] in again}
            for task in pool.as_completed(tasks):
                clip, shout = tasks[task]
                try: take = task.result()
                except SystemExit: raise
                except Exception as error: print('failed', clip['file'], error, flush=True); continue
                done += 1
                if not good(take, clip['text'], shout, quebec(clip)): bad += 1; print('check', clip['file'], take['score'], '|', clip['text'], '|', take['heard'], flush=True)
                if done % 50 == 0: print(done, 'of', len(tasks), 'spent', eleven.spent, flush=True)
        print('recorded', done, 'doubtful', bad, 'spent', eleven.spent)
    build(script)


if __name__ == '__main__':
    main()
