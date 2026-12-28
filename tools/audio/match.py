"""Chooses the takes. CLAP hears a sound and reads a sentence, and says how well they belong together.

  python sounds.py --parts [key ...]     lay out every candidate
  clap/bin/python match.py [key ...]     compare them, write picks.json (needs torch, transformers)
  python sounds.py [key ...]             build from the picks
"""
import json, os, re, sys
from pathlib import Path
import numpy as np, torch, librosa
from transformers import ClapModel, ClapProcessor

HERE = Path(__file__).resolve().parent
PARTS = Path(os.environ.get('KW_AUDIO_PARTS', Path.home() / '.scratch/tmp/kingswake/audio/parts'))
NOT = ['a gunshot', 'an explosion', 'glass breaking', 'a toilet flushing', 'a person talking', 'electronic beeps', 'a synthesizer', 'a fart', 'coins dropping', 'a camera shutter',
       'a computer keyboard', 'static noise', 'silence', 'a car engine', 'cartoon sound effect', 'a drum kit', 'a cough', 'a slot machine', 'a phone ringing']


def plain(t):
    t = re.sub(r'^One single ', '', t)
    return re.split(r', (?:only once|close-mic|field recording|completely dry|no music|no voices)', t)[0]


def main():
    files = {f.stem: np.load(f) for f in sorted(PARTS.glob('*.npz'))}
    keys = list(files)
    todo = sys.argv[1:] or keys
    dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
    name = 'laion/clap-htsat-unfused'
    model, read = ClapModel.from_pretrained(name).to(dev).eval(), ClapProcessor.from_pretrained(name)
    vec = lambda o: (o if torch.is_tensor(o) else o.pooler_output)
    unit = lambda x: x / x.norm(dim=-1, keepdim=True)
    texts = ['the sound of ' + t for t in [plain(str(files[k]['text'])) for k in keys] + NOT]
    path = HERE / 'picks.json'
    picks = json.loads(path.read_text()) if path.exists() else {}
    with torch.no_grad():
        T = unit(torch.cat([vec(model.get_text_features(**read(text=texts[i:i + 32], return_tensors='pt', padding=True, truncation=True).to(dev))) for i in range(0, len(texts), 32)]))
        for k in todo:
            f, n = files[k], keys.index(k)
            parts = [librosa.resample(f[p][:44100 * 10], orig_sr=44100, target_sr=48000) for p in f.files if p[0] == 'p']
            if not parts: continue
            F = unit(torch.cat([vec(model.get_audio_features(**read(audio=parts[i:i + 24], sampling_rate=48000, return_tensors='pt', padding=True).to(dev))) for i in range(0, len(parts), 24)]))
            sim = (F @ T.T).cpu().numpy()
            own, rank = sim[:, n], (sim > sim[:, n:n + 1]).sum(1)
            # How far it stands out from the ten sentences next to it.
            stand = own - np.sort(np.delete(sim, n, 1), 1)[:, -10:].mean(1)
            order = np.argsort(-(own + stand))
            most = min(int(f['keep']), len(order))
            few = min(most, 1 if most < 3 else 3 if most < 7 else 5)
            keep = [int(i) for j, i in enumerate(order[:most]) if j < few or rank[i] < 9 or own[i] > own[order[0]] - .1]
            picks[k] = dict(stamp=int(f['stamp']), keep=keep)
            print(k.ljust(14), f'{len(keep)}/{len(parts)}'.ljust(7), 'sim', [round(float(own[i]), 2) for i in keep], 'rank', [int(rank[i]) for i in keep], 'like', (keys + NOT)[int(np.argsort(-np.delete(sim, n, 1)[keep].mean(0))[0] + (np.argsort(-np.delete(sim, n, 1)[keep].mean(0))[0] >= n))], flush=True)
    path.write_text(json.dumps(picks, separators=(',', ':')) + '\n')


if __name__ == '__main__': main()
