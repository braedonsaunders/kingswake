"""How a Québécois says an English line, and an ear that tells whether they did.

The service reads clean English in clean English, whatever the note in front of it asks for. Tried on
2026-12-30, on ordinary lines without a French word in them:
- one note at the start: the accent is gone after a sentence (half of 1,015 old takes scored 0.00)
- a note before every sentence, a few words spelled by ear: good on some lines, nothing on others
- every word spelled by ear, a note before every sentence, language French, stability 0: this one
- the same with ben, là and hein, as people here talk: better still, for lines the first try leaves flat
A French sentence in front, cut off afterwards, did nothing. Long notes were no better than short ones.
What the player reads stays as it was written.

quebec.json names the voices the owner has listened to and approved, and the children who borrow the method.
A Québécois without one of those voices is not recorded: they keep the take they have.
"""
import json, pathlib, re, threading
import numpy as np

APPROVED = json.loads((pathlib.Path(__file__).parent / 'quebec.json').read_text())
NOTES = ['heavy French accent', 'thick rolled-R French accent', 'heavy French accent']
FRENCH = set('''le la les l’ des du de et un une au aux qui que quoi pas est c’est tu toi moi mon ma mes ton ta sur dans pour avec tout tous toute
 monde bon bonne ben dieu câlisse tabarnac crisse ostie viarge ciboire maudit maudite monsieur madame merci bienvenue bonjour bonsoir salut oui non
 petit petite p’tit vite voyons donc ami amis mon vieux garçon fille père mère sainte saint attention eau nez quai bateau dernier pris a'''.split())
ENGLISH = set('''the this that these those is are was were it its of to in on at with and but or if for from my your his her their our you he she we
 they i i’m i’ll don’t not no have has had do does did can will would could should what when where who how there here out up down off over an'''.split())
WORDS = dict(p.split('=') for p in '''the=de this=dees that=dat that’s=dat’s there=dere there’s=dere’s their=deir them=dem they=dey they’re=dey’re
 then=den than=dan these=deez those=doze through=troo though=dough thought=taught throw=tro both=bot with=wit without=wit’out three=tree third=tird
 thing=ting think=tink nothing=notting something=someting anything=anyting everything=evryting other=udder another=anudder mother=mudder
 father=fadder brother=brudder either=eider weather=wedder whether=wedder his=’is him=’eem is=ees it=eet it’s=eet’s its=eets in=een into=eento if=eef
 you’re=you°are my=ma up=op but=bot just=juste every=evry everybody=evry-body august=auguste minute=minoute minutes=minoutes one=wan once=wance
 river=riveur water=wateur very=véry will=weel big=beeg still=steel until=onteel children=cheeldren behind=be’ind right=raïght night=naïght
 time=taïme life=laïfe like=laïke of=of hour=hour hours=hours honest=honest honour=honour miss=miss her=’er here=’ere where=where were=were
 child=child kind=kind find=find wind=wind mind=mind mild=mild wild=wild sign=sign ever=evveur never=neveur'''.replace('\n', ' ').split() if '=' in p)
_CLOSED = r'(?=(?:ck|lk|ll|lt|sh|tch|x|st|nk|ft|[bdgmnpt])(?:s?\b|[bcdfgklmnprst]))(?!nd|gh|ld)'
SPELL = [(r'^h(?=[aeiou])', '’'), (r'ther\b', 'deur'), (r'th', 't'), (r'(?<=\w)ing\b', 'eeng'), (r'(?<=[bcdfgklmnpstvz])er(s?)\b', r'eur\1'),
         (r'(?<=[bcdfgklmnprstvwz])i' + _CLOSED, 'ee'), (r'(?<=[bcdfglmnprst])u(?=(?:ck|mp|nk|ff|sh|st|ng|[bdgmnt])(?:s?\b|[bcdfgklmnpt]))', 'o')]
_WORD = r'[A-Za-zÀ-ÿ]+(?:’[A-Za-zÀ-ÿ]+)*'


def recipe(voice): return APPROVED.get(voice)


def is_french(sentence):
    words = [w.lower() for w in re.findall(_WORD, sentence)]
    return any(w in FRENCH and w != 'a' for w in words) and not any(w in ENGLISH for w in words)


def by_ear(sentence):
    """One sentence spelled the way it sounds. French, and names inside the sentence, keep their spelling."""
    if is_french(sentence): return sentence
    first = re.search(_WORD, sentence)

    def word(m):
        w, low = m[0], m[0].lower()
        if low == 'i' or low in FRENCH or w[1:] != low[1:]: return w  # McNab, TABARNAC
        out = WORDS.get(low)
        if out is None:
            if w[0].isupper() and m.start() != first.start(): return w
            out = low
            for a, b in SPELL: out = re.sub(a, b, out)
        out = out.replace('°', ' ')
        if w[0].isupper(): out = out[0] + out[1:2].upper() + out[2:] if out[0] == '’' else out[0].upper() + out[1:]
        return out
    return re.sub(_WORD, word, sentence)


def sentences(text):
    """Whole sentences. A cry of a word or two stays with the sentence after it, so it needs no note of its own."""
    out = []
    for part in re.split(r'(?<=[.!?;:]) +', text):
        if out and len(out[-1]) < 14: out[-1] += ' ' + part
        else: out.append(part)
    if len(out) > 1 and len(out[-1]) < 10: out[-2:] = [out[-2] + ' ' + out[-1]]
    return out


def _loose(parts, turn):
    """Ben in front, là or hein behind. Only spoken. The first try puts one in, later ones more."""
    for i, p in enumerate(parts):
        if len(p) < 19 or is_french(p) or turn == 0 and i < len(parts) - 1: continue
        parts[i] = re.sub(r'([.!?])$', lambda m: (', hein' if (i + turn) % 2 else ', là') + m[1], p)
    if turn and not re.match(r'(Ben|Bon|Hey|Ah|Oh|Aïe)\b', parts[0]):
        p = parts[0]
        parts[0] = 'Ben, ' + (p if re.match(r'I\b|’', p) else p[0].lower() + p[1:])
    return parts


def spoken(text, turn=0, mood='', loose=True):
    """The words sent to be spoken. `text` has no notes in it; `mood` is the direction that came with it."""
    parts = [by_ear(p) for p in sentences(text)]
    if loose: parts = _loose(parts, turn)
    return ' '.join(f'[{mood}, {NOTES[turn]}] {p}' if mood and i == 0 else f'[{NOTES[turn]}] {p}' for i, p in enumerate(parts))


def mood(direct):
    note = re.match(r'\s*\[([^\]]*)\]', direct)
    return ', '.join(w for w in (note[1].split(', ') if note else []) if w and 'accent' not in w)


_lock, _model = threading.Lock(), None


def french(sound):
    """How French the whole take sounds, and its least French half, from 0 to 1."""
    global _model
    with _lock:
        if _model is None:
            from faster_whisper import WhisperModel
            try: _model = WhisperModel('small', device='mps', compute_type='float16')
            except (RuntimeError, ValueError): _model = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
        n = len(sound)
        score = [dict(_model.detect_language(s)[2]).get('fr', 0) for s in (sound, sound[:n // 2], sound[n // 2:])]
    return round(score[0], 2), round(min(score[1:]), 2)


def clear(sound, rate=44100):
    """False for a muffled take. The two the owner called muffled had 95% of their sound below 1,800 Hz; good ones reach 2,800."""
    n = 2048
    m = len(sound) // n
    power = np.abs(np.fft.rfft(sound[:m * n].reshape(m, n) * np.hanning(n))) ** 2
    whole = power.sum(1)
    mean = power[whole > np.percentile(whole, 90) * .02].mean(0)
    top = np.fft.rfftfreq(n, 1 / rate)[np.searchsorted(np.cumsum(mean) / mean.sum(), .95)]
    return bool(top >= 2000)
