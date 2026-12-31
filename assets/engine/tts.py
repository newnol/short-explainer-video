"""script.txt (one spoken line per row) -> vo.wav, cues.js, captions.srt

Row format:  caption text            or   caption text | how to say it
Voice, per line: voice/01.wav, voice/02.wav ... if present (own recording or any other TTS, needed for
languages Kokoro lacks, such as Vietnamese); otherwise Kokoro.
  python tts.py [--voice af_heart] [--speed 1.08] [--lang en-us] [--models DIR] [--tail 1.1]
"""
import argparse, json, re, pathlib
from itertools import combinations
import numpy as np, soundfile as sf
a = argparse.ArgumentParser(); a.add_argument('--voice', default='af_heart'); a.add_argument('--speed', type=float, default=1.08)
a.add_argument('--lang', default='en-us'); a.add_argument('--models', default='models'); a.add_argument('--tail', type=float, default=1.1); a = a.parse_args()
SR, LEAD, GAP = 24000, .35, .28
rows = [r.strip() for r in open('script.txt', encoding='utf8') if r.strip()]
kokoro = None

def speak(i, say):
    global kokoro
    f = pathlib.Path(f'voice/{i + 1:02d}.wav')
    if f.exists():
        x, sr = sf.read(f, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        return np.interp(np.arange(0, len(x) / sr, 1 / SR), np.arange(len(x)) / sr, x).astype('float32')
    if not kokoro:
        from kokoro_onnx import Kokoro
        kokoro = Kokoro(f'{a.models}/kokoro-v1.0.onnx', f'{a.models}/voices-v1.0.bin')
    return kokoro.create(say, voice=a.voice, speed=a.speed, lang=a.lang)[0]

def word_times(text, say, x, t0):
    """Estimate: spread words by length, then pin punctuation breaks to the real pauses in the audio."""
    n = 240; r = np.array([np.sqrt((x[k:k + n] ** 2).mean()) for k in range(0, len(x) - n, n)]); q = r < .03 * np.abs(x).max()
    gaps, st = [], None
    for k, v in enumerate(q):
        if v and st is None: st = k
        if not v and st is not None:
            if k - st >= 8 and st > 5: gaps.append((st / 100, k / 100))
            st = None
    gaps = [g for g in gaps if g[1] < len(x) / SR - .3]  # a breath at the very end is not a pause between phrases
    parts = [s.split() for s in re.split(r'(?<=[,.:;?!])\s+', text)]; dur = len(x) / SR
    heard = [s.split() for s in re.split(r'(?<=[,.:;?!])\s+', say)]  # respelled words take longer than their caption
    size = [sum(len(w) + 1.5 for w in ws) for ws in (heard if len(heard) == len(parts) else parts)]; guess = [dur * sum(size[:k + 1]) / sum(size) for k in range(len(parts) - 1)]
    # match pauses to punctuation: as many as possible, near where each break should fall, preferring long pauses
    gaps = sorted(sorted(gaps, key=lambda g: g[0] - g[1])[:8]); n = min(len(gaps), len(guess))
    cost = lambda c: sum(abs(guess[b] - (g[0] + g[1]) / 2) - 4 * (g[1] - g[0]) for b, g in zip(*c))
    pick = min(((b, g) for b in combinations(range(len(guess)), n) for g in combinations(gaps, n)), key=cost)
    joined, gaps = [[]], list(pick[1])
    for k, ws in enumerate(parts):
        joined[-1] += ws
        if k in pick[0]: joined.append([])
    parts = joined
    out, s = [], 0
    for k, ws in enumerate(parts):
        e = gaps[k][0] if k < len(gaps) else dur; tot = sum(len(w) + 1.5 for w in ws); c = 0
        for w in ws: out.append(dict(w=w, t=round(t0 + s + (e - s) * c / tot, 2))); c += len(w) + 1.5
        s = gaps[k][1] if k < len(gaps) else e
    return out

t, buf, lines = LEAD, [np.zeros(int(LEAD * SR), 'float32')], []
for i, row in enumerate(rows):
    text, say = (row.split('|') + [row])[:2] if '|' in row else (row, row)
    x = speak(i, say.strip()); k = np.where(np.abs(x) > .01)[0]; x = x[max(0, k[0] - 600):k[-1] + 1800]
    d = len(x) / SR; lines.append(dict(text=text.strip(), start=round(t, 2), end=round(t + d, 2), words=word_times(text.strip(), say.strip(), x, t)))
    buf += [x, np.zeros(int(GAP * SR), 'float32')]; t += d + GAP
x = np.concatenate(buf); sf.write('vo.wav', x / np.abs(x).max() * .85, SR)
cues = dict(duration=round(lines[-1]['end'] + a.tail, 2), lines=lines)
open('cues.js', 'w', encoding='utf8').write('const CUES = ' + json.dumps(cues, ensure_ascii=False, indent=1) + '\n')
f = lambda s: '%02d:%02d:%02d,%03d' % (s // 3600, s // 60 % 60, int(s) % 60, round(s % 1 * 1000) % 1000)
open('captions.srt', 'w', encoding='utf8').write('\n'.join(f"{i + 1}\n{f(c['start'])} --> {f(c['end'] + .2)}\n{c['text']}\n" for i, c in enumerate(lines)))
print(f"{cues['duration']} s"); [print(f"{c['start']:6.2f}-{c['end']:<6.2f} {c['text']}\n        " + ' '.join(f"{w['w']}@{w['t']}" for w in c['words'])) for c in lines]
