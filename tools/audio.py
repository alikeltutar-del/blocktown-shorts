"""Music + SFX generator driven by stories/<id>/story.json  ->  out/<id>/music.wav
usage: python3 tools/audio.py <story_id>
"""
import sys, json, numpy as np
import sys, json, numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
STORY = json.load(open(f"stories/{sys.argv[1]}/story.json"))
DUR = STORY["duration"]
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def add(x, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    x = x[: N - i]
    l = gain * np.sqrt(0.5 * (1 - pan)); r = gain * np.sqrt(0.5 * (1 + pan))
    L[i:i + len(x)] += x * l; R[i:i + len(x)] += x * r

def env(n, a=0.01, d=0.3, s=0.0, rel=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    if s == 0:
        e *= np.exp(-np.maximum(0, t - a) / d)
    else:
        e *= s + (1 - s) * np.exp(-np.maximum(0, t - a) / d)
    if rel:
        tail = int(rel * SR); e[-tail:] *= np.linspace(1, 0, tail)
    return e

def lp(x, f, order=2):
    b, a = signal.butter(order, min(f / (SR / 2), .99), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f1, f2):
    b, a = signal.butter(2, [f1 / (SR / 2), f2 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)

def osc(freq, dur, kind='sine', detune=0.0):
    t = np.arange(int(dur * SR)) / SR
    f = freq if np.isscalar(freq) else freq
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR
    if kind == 'sine': return np.sin(ph)
    if kind == 'saw':
        out = np.zeros_like(t)
        for d in (-detune, 0, detune):
            p = ph * (1 + d)
            out += 2 * ((p / (2 * np.pi)) % 1) - 1
        return out / 3
    if kind == 'tri': return 2 * np.abs(2 * ((ph / (2 * np.pi)) % 1) - 1) - 1
    if kind == 'sq': return np.sign(np.sin(ph))

def noise(dur): return rng.standard_normal(int(dur * SR))
def mtof(m): return 440 * 2 ** ((m - 69) / 12)

# ---------- SFX ----------
def boom(dur=2.5, f0=70, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(f0 * np.exp(-t * 3) + 28) / SR) * env(n, .005, dur * .35)
    nz = lp(noise(dur), 400) * env(n, .003, .25) * .8
    return (s + nz) * g
def rumble(dur, g=1.0):
    n = int(dur * SR); x = lp(noise(dur), 120, 4) * 3
    e = np.minimum(1, np.arange(n) / (SR * .4)) * np.minimum(1, (n - np.arange(n)) / (SR * .6))
    return x * e * g
def whoosh(dur=.7, f1=300, f2=3000, g=.5, up=True):
    n = int(dur * SR); x = noise(dur); out = np.zeros(n); k = 2048
    for i in range(0, n, k):
        fr = i / n; fc = f1 + (f2 - f1) * (fr if up else 1 - fr)
        seg = bp(x[max(0, i - 4096):i + k], fc * .7, min(fc * 1.4, 20000))[-(min(k, n - i)):]
        out[i:i + k] = seg
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return out * e * g * 3
def shimmer(dur=1.2, base=1200, g=.25):
    out = np.zeros(int(dur * SR))
    for k in range(7):
        f = base * (1 + k * .37) * (1 + rng.random() * .02)
        out += osc(f, dur) * env(len(out), .01 + k * .03, dur * .4)
    return out * g / 4
def thunder(dur=3.0, g=1.0):
    n = int(dur * SR); crack = hp(noise(.25), 800) * env(int(.25 * SR), .001, .06)
    body = lp(noise(dur), 300, 2) * env(n, .05, 1.0) * 2.0
    x = body; x[:len(crack)] += crack * 1.2
    return x * g
def crack_s(g=1.0):
    x = hp(noise(.5), 1500) * env(int(.5 * SR), .001, .05) * 1.6
    b = boom(1.2, 90, .5); b[:len(x)] += x * g; return b
def pop(g=.6):
    n = int(.35 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(300 + 900 * (1 - np.exp(-t * 18))) / SR) * env(n, .002, .1)
    return s * g
def boing(g=.5):
    n = int(.6 * SR); t = np.arange(n) / SR
    f = 220 + 160 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .005, .25) * g
def bonk(g=.6):
    n = int(.3 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(520 * np.exp(-t * 6)) / SR) * env(n, .001, .07)
    return (s + lp(noise(.3), 2000) * env(n, .001, .02)) * g
def wahwah(g=.25):
    out = []
    for m, d in ((62, .32), (61, .32), (60, .32), (59, .8)):
        n = int(d * SR); t = np.arange(n) / SR
        vib = 1 + .01 * np.sin(2 * np.pi * 6 * t) * (d > .5)
        x = lp(osc(mtof(m) * vib, d, 'saw', .003), 1300) * env(n, .03, 2, .9, .05)
        out.append(x)
    return np.concatenate(out) * g
def tick(g=.12):
    return hp(noise(.03), 3000) * env(int(.03 * SR), .0005, .008) * g + osc(2400, .03) * env(int(.03 * SR), .0005, .01) * g * .5
def stoneclack(g=.15):
    f = 900 + rng.random() * 1200
    return (osc(f, .08) * .5 + bp(noise(.08), f * .7, f * 1.5)) * env(int(.08 * SR), .0005, .02) * g
def riser(dur, g=.4):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 120 * 2 ** (t / dur * 3)
    x = osc(f, dur, 'saw', .01) * .5 + whoosh(dur, 200, 6000, .8)
    return lp(x, 4000) * (t / dur) ** 2 * g
def growl(dur=1.8, g=.6):
    n = int(dur * SR); t = np.arange(n) / SR
    am = 1 + .6 * np.sin(2 * np.pi * 23 * t)
    x = lp(osc(55 + 8 * np.sin(2 * np.pi * 1.3 * t), dur, 'saw', .02) * am + lp(noise(dur), 500) * .6, 900)
    return x * env(n, .25, 2.0, .7, .5) * g

# ---------- MUSIC ----------
BPM = 96; beat = 60 / BPM
def pad(notes, t0, dur, g=.08, cutoff=1200, att=.6):
    n = int(dur * SR)
    x = sum(osc(mtof(m), dur, 'saw', .004) for m in notes) / len(notes)
    x = lp(x, cutoff) * env(n, att, 10, 1.0, min(.8, dur * .4))
    add(x, t0, g, -.3); add(x, t0 + .011, g, .3)
def pluck(m, t0, g=.1, dur=.5, bright=3000, pan=0):
    n = int(dur * SR); x = lp(osc(mtof(m), dur, 'tri') + .3 * osc(mtof(m) * 2, dur), bright) * env(n, .003, .18)
    add(x, t0, g, pan)
def bell(m, t0, g=.07, dur=1.5):
    n = int(dur * SR); x = (osc(mtof(m), dur) + .4 * osc(mtof(m) * 2.76, dur) * env(n, .001, .2) + .2 * osc(mtof(m) * 5.4, dur) * env(n, .001, .08)) * env(n, .002, .5)
    add(x, t0, g, .2)
def drum(t0, g=.5):
    n = int(.5 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(55 + 110 * np.exp(-t * 30)) / SR) * env(n, .002, .18)
    add(x, t0, g)
def tom(t0, g=.35, f=90):
    n = int(.6 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-t * 20))) / SR) * env(n, .002, .25) + lp(noise(.6), 1500) * env(n, .001, .04) * .4
    add(x, t0, g)
def snare(t0, g=.18):
    n = int(.3 * SR); x = bp(noise(.3), 1200, 8000) * env(n, .001, .07) + osc(190, .3) * env(n, .001, .05) * .5
    add(x, t0, g)
def bass(m, t0, dur, g=.18):
    n = int(dur * SR); x = lp(osc(mtof(m), dur, 'saw', .002) + osc(mtof(m) / 2, dur) * .8, 400) * env(n, .01, 3, .8, .05)
    add(x, t0, g)


Dm = [50, 57, 62, 65]; Bb = [46, 53, 58, 62]; F = [48, 53, 57, 60]; C = [48, 55, 60, 64]; Gm = [43, 55, 58, 62]; A = [45, 52, 57, 61]
Em = [52, 59, 64, 67]; Am = [45, 52, 57, 60]; G = [43, 50, 55, 59]; D = [50, 57, 62, 66]

def m_hook(a, b): pad([38, 45, 50], a, b - a, .10, 500, .05)
def m_pulse(a, b, prog=((Dm, 50), (Bb, 46), (F, 48), (A, 45))):
    t = a; k = 0
    while t < b - .01:
        ch, bs = prog[k % 4]; d = min(beat * 4, b - t)
        pad(ch, t, d + .2, .05, 1400, .2); bass(bs - 12, t, d, .14)
        for s in range(8):
            tt = t + s * beat / 2
            if tt < b: pluck(ch[(s * 2) % 4] + 12, tt, .05, pan=(-.4 if s % 2 else .4))
        for s in range(4):
            if t + s * beat < b: drum(t + s * beat, .22 if s % 2 == 0 else .12)
        t += beat * 4; k += 1
def m_mystery(a, b): # sparse minor bells + low pad
    pad([45, 52, 57], a, b - a, .07, 700, .5)
    t = a; seq = [69, 72, 76, 74, 72, 69, 67, 64]; i = 0
    while t < b - .3: bell(seq[i % 8], t, .045); t += beat * 1.5; i += 1
def m_comic(a, b): add(wahwah(), a, .9)
def m_warm(a, b):
    warm = [(F, [65, 69, 72, 69]), (C, [64, 67, 72, 67]), (Bb, [62, 65, 70, 65]), (F, [60, 65, 69, 72])]
    t = a; k = 0
    while t < b - .01:
        ch, mel = warm[k % 4]; d = min(beat * 4, b - t); pad(ch, t, d + .3, .045, 900, .4)
        for s, m in enumerate(mel):
            if t + s * beat < b: bell(m + 12, t + s * beat, .06)
        t += beat * 4; k += 1
def m_storm(a, b):
    pad([38, 44, 50, 53], a, b - a, .11, 700, .3)
    for i in range(int((b - a) / (beat / 2))):
        tt = a + i * beat / 2; bass(26 if i % 8 < 6 else 25, tt, beat / 2 * .9, .12)
        if i % 4 == 0: tom(tt, .35, 70)
def m_chase(a, b):
    pad([40, 47, 52], a, b - a, .08, 900, .1)
    for i in range(int((b - a) / (beat / 4))):
        tt = a + i * beat / 4
        if i % 4 == 0: drum(tt, .3)
        if i % 8 == 4: snare(tt, .16)
        bass(28 + (3 if (i // 8) % 2 else 0), tt, beat / 4 * .8, .08)
def m_hope(a, b): pad([62, 65, 69, 74], a, b - a, .05, 2000, 1.2)
def m_build(a, b):
    n = max(6, int((b - a) * 5))
    for i in range(n): tom(a + (b - a) * (1 - (1 - i / n) ** 1.4), .2 + i * .02 * 16 / n, 80 + i * 3)
    pad([50, 57, 62], a, b - a, .08, 1500, 1.0)
def m_epic(a, b):
    tri = [([50, 57, 62, 66, 69], 38), ([47, 55, 59, 62, 67], 43), ([45, 52, 57, 61, 64], 45), ([50, 57, 62, 66, 69], 38)]
    t = a; k = 0
    while t < b - .01:
        ch, bs = tri[k % 4]; d = min(beat * 4, b - t); pad(ch, t, d + .2, .10, 2600, .05); bass(bs, t, d, .2)
        for s in range(8):
            tt = t + s * beat / 2
            if tt < b:
                drum(tt, .3 if s % 4 == 0 else .14)
                if s % 4 == 2: snare(tt, .14)
        t += beat * 4; k += 1
def m_resolve(a, b):
    pad([50, 57, 62, 66, 69, 74], a, b - a, .09, 2200, .3)
    for i, m in enumerate([74, 78, 81, 86]): bell(m, a + .05 + i * .18, .06)
def m_sad(a, b): pad([45, 52, 57, 60], a, b - a, .07, 900, .8); [bell(m, a + i * beat * 2, .04) for i, m in enumerate([72, 71, 69, 64]) if a + i * beat * 2 < b]
def m_ominous(a, b): pad([37, 44, 50], a, b - a, .12, 500, .2); pad([63, 68], a + (b - a) * .45, (b - a) * .55, .05, 1200, .5)
def m_silence(a, b): pass
MOODS = {k[2:]: v for k, v in globals().items() if k.startswith('m_')}

SFX = {
 'boom': lambda g: boom(2.5, 60, g), 'bigboom': lambda g: boom(3.5, 55, g), 'rumble': lambda g: rumble(2.0, g), 'longrumble': lambda g: rumble(3.0, g),
 'whoosh': lambda g: whoosh(.7, 300, 2500, g), 'whoosh_down': lambda g: whoosh(.6, 300, 2000, g, False), 'shimmer': lambda g: shimmer(1.3, 1200, g),
 'thunder': lambda g: thunder(2.6, g), 'crack': lambda g: crack_s(g), 'pop': lambda g: pop(g), 'boing': lambda g: boing(g), 'bonk': lambda g: bonk(g),
 'riser': lambda g: riser(1.5, g), 'longriser': lambda g: riser(3.0, g), 'growl': lambda g: growl(1.8, g), 'tick': lambda g: tick(g), 'clack': lambda g: stoneclack(g),
 'wahwah': lambda g: wahwah(g),
}
for a, b, mood in STORY["music"]["sections"]:
    MOODS[mood](a, b)
for ev in STORY["music"]["sfx"]:
    t, kind = ev[0], ev[1]; g = ev[2] if len(ev) > 2 else .6; pan = ev[3] if len(ev) > 3 else 0
    rep = ev[4] if len(ev) > 4 else None  # [count, span] -> repeated over span seconds
    if rep:
        for i in range(rep[0]): add(SFX[kind](g), t + rep[1] * i / rep[0], 1, (rng.random() * 1.2 - .6) if pan == 'rand' else pan)
    else: add(SFX[kind](g), t, 1, pan if pan != 'rand' else 0)

import os
os.makedirs(f'out/{sys.argv[1]}', exist_ok=True)
mixd = np.stack([L, R], 1); mixd = np.tanh(mixd * 1.4) / np.tanh(1.4); mixd /= np.max(np.abs(mixd)) * 1.05
fade = int(.25 * SR); mixd[-fade:] *= np.linspace(1, 0, fade)[:, None]
wavfile.write(f'out/{sys.argv[1]}/music.wav', SR, (mixd * 32767).astype(np.int16)); print('music ok')
