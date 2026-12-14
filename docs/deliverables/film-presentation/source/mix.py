# Mixage : piste voix (vo/cNN.wav calées sur cues.json) + musique, avec atténuation de la musique sous la voix.
# Produit mix_voix.wav (voix + musique) et mix_musique.wav (musique seule, pour une présentation commentée en direct).
import json, os, wave, subprocess, numpy as np
from scipy.signal import fftconvolve
SR = 48000
def rd(p):
    with wave.open(p) as w:
        n, ch, sr = w.getnframes(), w.getnchannels(), w.getframerate()
        a = np.frombuffer(w.readframes(n), '<i2').astype(np.float32) / 32768
    a = a.reshape(-1, ch)
    if sr != SR: a = np.stack([np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a[:, c]) for c in range(ch)], 1)
    return a
def wr(p, a):
    with wave.open(p, 'wb') as w:
        w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes())
cues = json.load(open('cues.json')); END = cues['end']; N = int((END + 0.3) * SR)
v = np.zeros(N, np.float32)
for c in cues['cues']:
    s = rd(f"vo/c{c['i']:02d}.wav")[:, 0]; i = int(c['start'] * SR); v[i:i + len(s)] += s[:N - i]
wr('vo/voice_raw.wav', v[:, None])
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'vo/voice_raw.wav', '-af',
  'highpass=f=80,equalizer=f=200:t=q:w=1:g=1.5,equalizer=f=3000:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2:attack=10:release=180:makeup=1.5',
  '-ar', str(SR), 'vo/voice_proc.wav'], check=True)
v = rd('vo/voice_proc.wav')[:, 0]
act = np.abs(v) > 1e-3; v *= 10 ** (-16 / 20) / np.sqrt(np.mean(v[act] ** 2))
m = rd('music.wav'); M = min(len(m), len(v)); m, v = m[:M], v[:M]
k = int(.3 * SR); env = fftconvolve(np.abs(v), np.ones(k) / k, 'same'); env = fftconvolve(env, np.ones(k) / k, 'same')
duck = 1 - 0.62 * np.clip(env / 0.04, 0, 1)
wr('mix_voix_raw.wav', m * 10 ** (float(os.environ.get('MUSIQUE_DB', -13)) / 20) * duck[:, None] + v[:, None])
wr('mix_musique_raw.wav', m * 10 ** (-9 / 20))
for a, b in [('mix_voix_raw.wav', 'mix_voix.wav'), ('mix_musique_raw.wav', 'mix_musique.wav')]:
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', a, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', str(SR), b], check=True)
print('ok', round(M / SR, 2), 's')
