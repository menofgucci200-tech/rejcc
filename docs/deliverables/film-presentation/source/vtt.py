# Sous-titres WebVTT à partir de cues.json : python3 vtt.py <sortie.vtt>
import json, sys
f = lambda t: f"{int(t//3600):02d}:{int(t%3600//60):02d}:{t%60:06.3f}"
c = json.load(open('cues.json'))['cues']; o = 'WEBVTT\n'
for i, x in enumerate(c):
    fin = min(x['end'] + .25, c[i+1]['start'] - .04 if i + 1 < len(c) else 1e9)
    o += f"\n{f(x['start'])} --> {f(fin)}\n{x['text']}\n"
open(sys.argv[1], 'w').write(o)
