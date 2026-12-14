# Voix guide (synthèse macOS « Thomas », français) + calage : produit vo/cNN.wav et cues.json.
# À remplacer par un enregistrement humain pour la version définitive : le film se recale sur cues.json.
import json, subprocess, wave, os, sys
VOICE = os.environ.get('VOICE', 'Thomas'); RATE = os.environ.get('RATE', '172')
os.makedirs('vo', exist_ok=True)
sc = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'script.json')))['cues']
if os.environ.get('MOBILE'):  # version verticale : phrases propres au téléphone (textV / sayV)
    sc = [{**c, 'text': c.get('textV', c['text']), 'say': c.get('sayV', c['say'])} for c in sc]
t = 0.0; out = []
for i, c in enumerate(sc):
    t += c.get('lead', 0)
    aiff, wav = f'vo/c{i:02d}.aiff', f'vo/c{i:02d}.wav'
    subprocess.run(['say', '-v', VOICE, '-r', RATE, '-o', aiff, c['say']], check=True)
    # coupe les silences de début/fin, 48 kHz mono
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', aiff, '-af',
        'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse',
        '-ar', '48000', '-ac', '1', wav], check=True)
    os.remove(aiff)
    with wave.open(wav) as w: d = w.getnframes() / w.getframerate()
    out.append({'i': i, 'ch': c['ch'], 'text': c['text'], 'start': round(t, 2), 'end': round(t + d, 2)})
    t += d + c.get('gap', 0.5)
json.dump({'end': round(t, 2), 'cues': out}, open('cues.json', 'w'), ensure_ascii=False, indent=1)
for c in out: print(f"{c['start']:6.2f} {c['end']:6.2f} {c['ch']:10s} {c['text'][:70]}")
print('durée totale', round(t, 2))
open('cues.js', 'w').write('window.CUES = ' + json.dumps({'end': round(t, 2), 'cues': out}, ensure_ascii=False) + ';\n')
