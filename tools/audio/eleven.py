"""The ElevenLabs calls this game needs. The key is read at run time from the art pipeline and never printed.

FLOOR is what always stays on the plan. No more than three calls run at once.
"""
import contextlib, fcntl, json, os, pathlib, threading, time, urllib.error, urllib.request

ENV = pathlib.Path(os.environ.get('KW_ELEVEN_ENV', pathlib.Path(__file__).resolve().parents[2] / '.env.local'))
WORK = pathlib.Path(os.environ.get('KW_AUDIO_WORK', pathlib.Path.home() / '.scratch/tmp/kingswake/audio'))
GAME = pathlib.Path(__file__).resolve().parents[2]
BASE = 'https://api.elevenlabs.io'
FLOOR = int(os.environ.get('KW_ELEVEN_FLOOR', 60_500))
spent = 0
_lock, _checked = threading.Lock(), [0.0, 0]


@contextlib.contextmanager
def _slot():
    """One of three places, shared by every tool that is running."""
    WORK.mkdir(parents=True, exist_ok=True)
    while True:
        for i in range(3):
            with open(WORK / f'.slot-{i}', 'w') as place:
                try: fcntl.flock(place, fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError: continue
                yield
                return
        time.sleep(.15)


def _key():
    for line in ENV.read_text().splitlines():
        name, _, value = line.partition('=')
        if name.strip().removeprefix('export ') == 'ELEVENLABS_API_KEY':
            return value.strip().strip('"\'')
    raise SystemExit('ELEVENLABS_API_KEY is missing from ' + str(ENV))


def _send(method, path, body):
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(BASE + path, data, method=method, headers={
        'xi-api-key': _key(), 'content-type': 'application/json'})
    with urllib.request.urlopen(request, timeout=300) as reply:
        return reply.read(), int(float(reply.headers.get('character-cost') or 0))


def credits_left():
    plan = json.loads(_send('GET', '/v1/user/subscription', None)[0])
    return plan['character_limit'] - plan['character_count']


def _afford():
    with _lock:
        if time.time() - _checked[0] > 45:
            _checked[1] = credits_left()
            _checked[0] = time.time()
        if _checked[1] < FLOOR:
            raise SystemExit(f'Stopping: {_checked[1]} credits left')


def call(method, path, body=None):
    """Returns the reply as bytes. Waits and tries again when the service is busy."""
    global spent
    if body is not None:
        _afford()
    for attempt in range(7):
        try:
            with _slot():
                reply, cost = _send(method, path, body)
            with _lock:
                spent += cost
                _checked[1] -= cost
            return reply
        except urllib.error.HTTPError as error:
            text = error.read().decode(errors='replace')[:400]
            if error.code in (409, 429, 500, 502, 503) and attempt < 6:
                time.sleep(2 + 3 * attempt)
                continue
            raise RuntimeError(f'{method} {path.split("?")[0]}: {error.code} {text}') from None
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if attempt == 6:
                raise
            time.sleep(3 + attempt)


def speak(voice, text, path, model='eleven_v4', settings=None, language='en'):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(call('POST', f'/v1/text-to-speech/{voice}?output_format=mp3_44100_128', {
        'text': text, 'model_id': model, 'voice_settings': settings or {'stability': .5}, 'language_code': language}))


def effect(text, seconds, path, loop=False, influence=.45):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(call('POST', '/v1/sound-generation?output_format=mp3_44100_128', {
        'text': text, 'duration_seconds': seconds, 'loop': loop, 'prompt_influence': influence}))


def compose(text, seconds, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(call('POST', '/v1/music?output_format=mp3_44100_192', {
        'prompt': text, 'music_length_ms': int(seconds * 1000), 'model_id': 'music_v2', 'force_instrumental': True}))
