"""Records the finished films. Needs kokoro-onnx (Apache 2.0) with kokoro-v1.0.onnx and voices-v1.0.bin.
   python tools/record.py <folder with the two model files> [only-this-voice ...]"""
import json, os, re, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(HERE, 'voices')
k = Kokoro(os.path.join(sys.argv[1], 'kokoro-v1.0.onnx'), os.path.join(sys.argv[1], 'voices-v1.0.bin'))
# Each part is a blend of stock voices: (blend, speed, pitch). Nobody real is imitated.
V = {
    'tell': ({'bf_emma': .6, 'zf_xiaoxiao': .4}, .92, 1), 'girl': ({'af_bella': .45, 'zf_xiaoyi': .55}, .95, 1.07), 'child': ({'af_bella': .4, 'zf_xiaoyi': .6}, .92, 1.16),
    'boy': ({'am_puck': .55, 'zm_yunxia': .45}, .97, 1.05), 'lad': ({'am_fenrir': .5, 'zm_yunxi': .5}, .96, 1.02), 'man': ({'bm_daniel': .5, 'zm_yunxi': .5}, .92, 1),
    'elder': ({'bm_george': .6, 'zm_yunjian': .4}, .86, .95), 'deep': ({'bm_lewis': .6, 'zm_yunjian': .4}, .84, .9), 'calm': ({'bf_isabella': .4, 'bm_fable': .35, 'zf_xiaobei': .25}, .84, .97),
    'lady': ({'bf_isabella': .55, 'zf_xiaobei': .45}, .93, 1), 'young': ({'af_sarah': .55, 'zf_xiaoyi': .45}, .98, 1), 'gran': ({'bf_lily': .5, 'zf_xiaobei': .5}, .86, .93), 'lively': ({'am_puck': .65, 'zm_yunyang': .35}, 1.06, 1.05)
}
# How to say the names. The words on screen don't change.
SAY = [('Card: listed', 'Listed'), ('THE GREAT SAGE WAS HERE.', 'The Great Sage was here.'), ('108,000 li', 'a hundred and eight thousand lee'), ('Tai Hang', 'Tie Hahng'), ('Ah-Kai', 'Ah Kye'), ('Por Por', 'Paw Paw'), ('Leifeng', 'Lay-fung'), ('A Shu umbrella', 'A Shoo umbrella'),
       ('Su Shi', 'Soo Shuh'), ('Huaimin', 'Hwhy-min'), ('Huangzhou', 'Hwahng-joe'), ('Uncle Keung', 'Uncle Kerng'), ('Auntie Fong', 'Auntie Fong'), ('1880,', 'Eighteen eighty,'), ('2011', 'twenty eleven'), ('tock', 'tok'), ('Hakka', 'Hahkka')]
style = {n: sum(k.get_voice_style(v) * w for v, w in b.items()).astype(np.float32) for n, (b, _, _) in V.items()}
# The site ships one file with every recording in it. Cut it up again, so only new lines need recording
PACK = os.path.join(OUT, 'all.mp3'); src = open(os.path.join(HERE, 'core', 'clips.js')).read(); at = re.search(r'\.at = (\{.*?\});', src)
if os.path.exists(PACK) and at:
    b = open(PACK, 'rb').read()
    for q, (o, n) in json.loads(at.group(1)).items():
        f = os.path.join(OUT, q + '.mp3')
        if not os.path.exists(f): open(f, 'wb').write(b[o:o + n])
L = json.loads(subprocess.check_output(['node', os.path.join(HERE, 'tools', 'lines.mjs')])); only = set(sys.argv[2:]); os.makedirs(OUT, exist_ok=True)
for l in L:
    f = os.path.join(OUT, l['key'] + '.mp3')
    if only and l['voice'] not in only or os.path.exists(f) and not only: continue
    t = l['text']
    for a, b in SAY: t = t.replace(a, b)
    _, sp, pi = V[l['voice']]
    x, r = k.create(t.replace('’', "'"), voice=style[l['voice']], speed=sp / pi, lang='en-gb')
    i = np.flatnonzero(np.abs(x) > .012); x = x[max(0, i[0] - r // 25):i[-1] + r // 8]
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(int(r * pi)), '-ac', '1', '-i', '-', '-af', f'aresample={r},highpass=f=70,loudnorm=I=-17:TP=-2:LRA=9,aresample={r},afade=t=in:d=0.01', '-c:a', 'libmp3lame', '-b:a', '48k', f], input=x.astype(np.float32).tobytes(), check=True)
# Old recordings whose line has changed are removed, and the page is told how long each clip runs
want = {l['key'] for l in L}; clips = {}
for n in sorted(os.listdir(OUT)):
    q, e = os.path.splitext(n)
    if e != '.mp3' or q == 'all': continue
    if q not in want: os.remove(os.path.join(OUT, n)); continue
    clips[q] = round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(OUT, n)])), 2)
at, whole = {}, b''
for q in clips: b = open(os.path.join(OUT, q + '.mp3'), 'rb').read(); at[q] = [len(whole), len(b)]; whole += b
open(PACK, 'wb').write(whole)
open(os.path.join(HERE, 'core', 'clips.js'), 'w').write('/* Red Inkstone · clips.js — how long each recording runs, in seconds, and where it sits in voices/all.mp3. Written by tools/record.py. */\n(g => { const RI = (g.RI = g.RI || {}); (RI.voice = RI.voice || {}).clips = ' + json.dumps(clips, separators=(',', ':')) + '; RI.voice.at = ' + json.dumps(at, separators=(',', ':')) + "; })(typeof globalThis !== 'undefined' ? globalThis : window);\n")
print(len(L), 'lines,', len(clips), 'recordings,', round(sum(clips.values())), 'seconds')
