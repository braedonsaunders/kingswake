"""Names what a sound file sounds like, with YAMNet (16 MB, 521 AudioSet classes). A second opinion on generated effects.

  python ears.py file.mp3 ...        model and class list are read from WORK/yamnet
"""
import csv, functools, sys
import numpy as np
from eleven import WORK
from hear import load


@functools.cache
def model():
    import onnxruntime
    names = [r['display_name'] for r in csv.DictReader(open(WORK / 'yamnet/classes.csv'))]
    return onnxruntime.InferenceSession(str(WORK / 'yamnet/yamnet.onnx'), providers=['CPUExecutionProvider']), names


def name(path, top=6):
    """The strongest classes over the whole file, by their best moment."""
    session, names = model()
    w = load(path)
    w = np.concatenate([w, np.zeros(max(0, 16000 - len(w)), np.float32)])
    w /= max(np.abs(w).max(), 1e-5)
    entry = session.get_inputs()[0]
    scores = [o for o in session.run(None, {entry.name: w if len(entry.shape) == 1 else w[None]}) if o.shape[-1] == 521][0].reshape(-1, 521)
    best = np.sort(scores, 0)[-max(1, len(scores) // 3):].mean(0)
    return [(names[i], round(float(best[i]), 2)) for i in np.argsort(-best)[:top]]


if __name__ == '__main__':
    for path in sys.argv[1:]:
        print(path.rsplit('/', 1)[-1].ljust(22), ', '.join(f'{n} {v}' for n, v in name(path)))
