"""English narration with Kokoro (local, free) -> out/<id>/vo.wav
usage: python3 tools/vo.py <story_id>
Models auto-download from GitHub into tts_models/ on first run.
Prints each line's length vs. its slot (time until the next line); fix any OVER by shortening the text or moving caption times."""
import sys, os, json, subprocess, numpy as np, soundfile as sf
from scipy.signal import resample_poly
sid = sys.argv[1]; S = json.load(open(f'stories/{sid}/story.json')); V = S['vo']
os.makedirs('tts_models', exist_ok=True); os.makedirs(f'out/{sid}', exist_ok=True)
base = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
for f in ['kokoro-v1.0.onnx', 'voices-v1.0.bin']:
    if not os.path.exists(f'tts_models/{f}'): subprocess.run(['curl', '-sSL', '-o', f'tts_models/{f}', base + f], check=True)
from kokoro_onnx import Kokoro
k = Kokoro('tts_models/kokoro-v1.0.onnx', 'tts_models/voices-v1.0.bin')
SR = 44100; N = int(S['duration'] * SR); vo = np.zeros(N)
items = [(a, txt, V['voice'], V.get('speed', 1.08), None) for a, txt in V['lines']] + [tuple(x) for x in V.get('special', [])]
items.sort(key=lambda x: x[0]); starts = [x[0] for x in items] + [S['duration']]
def trim(s):
    nz = np.where(np.abs(s) > .01)[0]; return s[max(0, nz[0] - 200): nz[-1] + 800]
for i, (a, txt, voice, speed, fx) in enumerate(items):
    s, sr = k.create(txt, voice=voice, speed=speed, lang='en-us'); s = trim(s)
    if fx == 'villain':
        sf.write('/tmp/_v.wav', s, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_v.wav', '-af', f'asetrate={sr}*0.82,aresample={sr},atempo=1.08,aecho=0.8:0.7:60|120:0.35|0.2,volume=1.3', '/tmp/_v2.wav'], check=True)
        s, sr = sf.read('/tmp/_v2.wav')
    if fx == 'giant':  # big gentle voice (Mama Cloud): lower pitch, soft echo
        sf.write('/tmp/_v.wav', s, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_v.wav', '-af', f'asetrate={sr}*0.86,aresample={sr},atempo=1.04,aecho=0.8:0.6:70:0.25,volume=1.2', '/tmp/_v2.wav'], check=True)
        s, sr = sf.read('/tmp/_v2.wav')
    if fx == 'tiny':  # small high creature voice (pitch up)
        sf.write('/tmp/_v.wav', s, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_v.wav', '-af', f'asetrate={sr}*1.28,aresample={sr},atempo=0.9', '/tmp/_v2.wav'], check=True)
        s, sr = sf.read('/tmp/_v2.wav')
    s = resample_poly(s, SR, sr); slot = starts[i + 1] - a; ln = len(s) / SR
    if ln > slot and ln < slot * 1.06: s = resample_poly(s, 100, int(100 * ln / slot) + 1); ln = len(s) / SR
    print(f'{a:6.2f} slot {slot:4.2f} len {ln:4.2f} {"OVER" if ln > slot + .02 else ""} {txt}')
    st = int(a * SR); s = s[:N - st]; vo[st:st + len(s)] += s
vo /= np.max(np.abs(vo)) * 1.12; sf.write(f'out/{sid}/vo.wav', vo, SR); print('vo ok')
