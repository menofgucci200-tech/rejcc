# Voix guide (macOS « Thomas ») et minutage d'un film d'espace : [MOBILE=1] python3 montage.py <espace>
# Lit espaces/<espace>.js et les enregistrements ($SP/espaces/<espace>/actes.json) ; écrit $SP/tuto/<espace>/plan.js, cues.json et vo/.
import json, os, re, subprocess, sys, wave
slug = sys.argv[1]; SP = os.environ['SP']; V = '-v' if os.environ.get('MOBILE') else ''; D = f'{SP}/tuto/{slug}{V}'; os.makedirs(D + '/vo', exist_ok=True)
X = json.loads(subprocess.check_output(['node', 'plan.js', slug])); A = json.load(open(f'{SP}/espaces/{slug}{V}/actes.json'))
VOICE = os.environ.get('VOICE', 'Thomas'); RATE = os.environ.get('RATE', '172')
DIRE = [(r'dashboard(\.| point )rejcc\.org', 'dache-borde point Rèje point org'), (r'rejcc\.org', 'Rèje point org'), (r'REJCC', 'Rèje'), (r'e-mail', 'i-mèl'), (r'(?i)\bévénement', 'évènement'), (r'(?i)marketplace', 'markète-plèsse'),
        (r'QR code', 'Q R code'), (r'CathoImpact', 'Catho-Impacte'), (r'PDF', 'P D F'), (r'WhatsApp', 'Ouatsappe'), (r'Google Meet', 'Gougueul Mite'), (r'dashboard', 'dache-borde'), (r'\bstory\b', 'stori'), (r'[«»]', ''), (r' : ', ' : [[slnc 120]] '), (r'\. (?=[A-ZÀÉÊ])', '. [[slnc 200]] ')]
def ecrit(s): return s.replace('dashboard point rejcc.org', 'dashboard.rejcc.org')
def dire(s):
    for a, b in DIRE: s = re.sub(a, b, s)
    return s
n = 0; cues = []
def voix(txt, t, ch):
    global n
    w = f'{D}/vo/c{n:02d}.wav'; a = w[:-4] + '.aiff'
    subprocess.run(['say', '-v', VOICE, '-r', RATE, '-o', a, dire(txt)], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', a, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', '-ar', '48000', '-ac', '1', w], check=True); os.remove(a)
    with wave.open(w) as f: d = f.getnframes() / f.getframerate()
    cues.append({'i': n, 'ch': ch, 'text': ecrit(txt), 'start': round(t, 2), 'end': round(t + d, 2)}); n += 1
    return t + d
MINI = {'page': .9, 'clic': 1.5, 'saisie': 1.3, 'defile': 1.0, 'montre': 1.7}
t = voix(X['intro'], 1.4, 'ouverture') + 1.1
plan = {'slug': slug + V, 'hote': X['hote'], 'kicker': X['kicker'], 'titre': X['titre'], 'intro': [0, t], 'parcours': []}
for p, a in zip(X['parcours'], A):
    P = {'titre': p['titre'], 'mobile': p['mobile'], 'carte': t, 'etapes': []}
    t = max(voix(p['dit'], t + .45, 'parcours') + .45, t + 2.3); P['debut'] = t
    for e, ac in zip(p['etapes'], a['etapes']):
        ac = [x for x in ac if x['t'] in MINI and not x.get('err')]
        fin = voix(e['dit'], t + .4, 'etape') + .6; mini = sum(MINI[x['t']] for x in ac)
        k = max(.72, (fin - t) / mini) if mini > fin - t else (fin - t) / mini if mini else 1
        E = {'label': e['label'], 'debut': t, 'actes': []}; u = t
        for x in ac: d = MINI[x['t']] * k; E['actes'].append({**x, 'a': round(u, 3), 'b': round(u + d, 3)}); u += d
        t = max(fin, u + .3); E['fin'] = t; P['etapes'].append(E)
    P['fin'] = t; plan['parcours'].append(P)
plan['outro'] = t; t = voix(X['fin'], t + .9, 'signature') + 3.0; plan['end'] = round(t, 2)
json.dump({'end': plan['end'], 'cues': cues}, open(D + '/cues.json', 'w'), ensure_ascii=False, indent=1)
open(D + '/plan.js', 'w').write('window.PLAN = ' + json.dumps(plan, ensure_ascii=False) + ';\n')
print(slug + V, f"{int(t//60)} min {int(t%60):02d}")
