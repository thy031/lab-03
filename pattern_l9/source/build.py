#!/usr/bin/env python3
"""EDA lesson video builder - portable pipeline.

usage: python3 build.py <project_dir> <command> [args]

commands
  check              validate timeline, captions and lab times
  html               assemble build/lesson.html (the animation page)
  shot T [T ...]     screenshots at times (seconds) -> build/shots/ + contact sheet
  render             render all frames in parallel -> build/nocap.mp4 (silent, no captions)
  voice              offline English voice (ffmpeg flite) -> build/narration.wav, build/sched.json
  captions           write dist/<slug>.<lang>.vtt + script txt from timeline CAP + captions.<lang>.json
  mux                video + audio + subtitle tracks -> dist/<slug>_narrated.mp4 + mp3
  site               lab player (index.html + serve.py + media) -> dist/
  portal             multi-lesson course portal (index.html + toc.html + nav-shell.js + quiz.json) -> dist/portal/
  zip                dist/<slug>_lesson.zip
  all                html render voice captions mux site zip

project files: lesson.json  timeline.js  model.js(optional)  scenes.js  labs.js  captions.<lang>.json  pronounce.json(optional)
"""
import sys, os, re, json, subprocess, shutil, glob

TK = os.path.dirname(os.path.abspath(__file__))
TPL = os.path.join(TK, 'templates')
PROJ = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else '.'
def P(*a): return os.path.join(PROJ, *a)
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
def sh(cmd, **k):
    r = subprocess.run(cmd, capture_output=True, text=True, **k)
    if r.returncode: raise SystemExit('FAILED: ' + ' '.join(cmd)[:200] + '\n' + r.stderr[-800:])
    return r.stdout

CFG = json.load(open(P('lesson.json'))) if os.path.exists(P('lesson.json')) else {}
SLUG = CFG.get('slug', 'lesson')
FPS = CFG.get('fps', 30)
FONT_PRELOAD = "Promise.all([document.fonts.load('700 30px P'),document.fonts.load('500 30px P'),document.fonts.load('400 30px L'),document.fonts.load('700 30px L'),document.fonts.load('700 30px M')])"

LANGS = {'zh': ('中文', 'zho', 'zh-Hans'), 'en': ('English', 'eng', 'en'), 'ms': ('Bahasa Melayu', 'msa', 'ms'),
         'es': ('Español', 'spa', 'es'), 'ja': ('日本語', 'jpn', 'ja'), 'ko': ('한국어', 'kor', 'ko')}

def timeline():
    t = rd(P('timeline.js'))
    dur = float(re.search(r'const DUR=([\d.]+)', t).group(1))
    a = t.index('const CAP=['); b = t.index('const BUB')
    caps = [(float(s), float(e), x) for s, e, x in re.findall(r'\[([\d.]+),([\d.]+),"(.*?)"\]', t[a:b])]
    sl = re.findall(r'\{s:([\d.]+),e:([\w.]+)', t)
    ends = [dur if e == 'DUR' else float(e) for s, e in sl]
    return dur, caps, ends

def labs_times():
    p = P('labs.js')
    return [float(x) for x in re.findall(r"\bat:\s*([\d.]+)", rd(p))] if os.path.exists(p) else []

# ---------------------------------------------------------------- check
def cmd_check():
    dur, caps, ends = timeline(); ok = True
    starts = [0] + ends[:-1]
    for i, (s, e, t) in enumerate(caps):
        sc = max(k for k in range(len(starts)) if starts[k] <= s + 1e-6)
        if e > ends[sc] + .01: print(f'cue {i} ({s}-{e}) runs past scene {sc} end {ends[sc]}'); ok = False
        if e - s < .8: print(f'cue {i} too short'); ok = False
    for f in glob.glob(P('captions.*.json')):
        n = len(json.load(open(f, encoding='utf-8')))
        if n != len(caps): print(f'{os.path.basename(f)}: {n} lines but {len(caps)} cues'); ok = False
    for a in labs_times():
        if not any(abs(a - (e - .6)) < 1.5 for e in ends): print(f'note: lab at {a} is mid-scene (fine if intended; the pause should land in a gap in the narration)')
    print('cues', len(caps), 'scenes', len(ends), 'duration', dur, 'labs', labs_times())
    print('OK' if ok else 'PROBLEMS FOUND')

# ---------------------------------------------------------------- html
def cmd_html():
    parts = [rd(os.path.join(TPL, 'head.html')), rd(P('timeline.js'))]
    if os.path.exists(P('model.js')): parts.append(rd(P('model.js')))
    parts += [rd(os.path.join(TPL, 'furniture.js')), rd(P('scenes.js')), rd(os.path.join(TPL, 'frame.js'))]
    wr(P('build', 'lesson.html'), '\n'.join(parts)); print('wrote build/lesson.html')

def _open_page(pw, nocap=True):
    br = pw.chromium.launch(); pg = br.new_page(viewport={'width': 1920, 'height': 1080})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    if nocap: pg.add_init_script('window.NOCAP=true')
    pg.goto('file://' + P('build', 'lesson.html')); pg.evaluate(FONT_PRELOAD); pg.wait_for_timeout(400)
    return br, pg, errs

def cmd_shot(times):
    from playwright.sync_api import sync_playwright
    from PIL import Image
    os.makedirs(P('build', 'shots'), exist_ok=True); files = []
    with sync_playwright() as pw:
        br, pg, errs = _open_page(pw, nocap=False)
        for t in times:
            pg.evaluate(f'frame({t})'); f = P('build', 'shots', f's_{t}.png'); pg.screenshot(path=f); files.append(f)
        print('page errors:', errs); br.close()
    cols = 2; rows = (len(files) + 1) // 2; sheet = Image.new('RGB', (1920, 540 * rows), 'white')
    for i, f in enumerate(files): sheet.paste(Image.open(f).resize((960, 540)), ((i % cols) * 960, (i // cols) * 540))
    sheet.save(P('build', 'shots', 'sheet.png')); print('contact sheet: build/shots/sheet.png')

# ---------------------------------------------------------------- render
def cmd_render_worker(a, b, name):
    from playwright.sync_api import sync_playwright
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', P('build', name + '.mp4')], stdin=subprocess.PIPE)
    with sync_playwright() as pw:
        br, pg, errs = _open_page(pw)
        for f in range(a, b):
            pg.evaluate(f'frame({f / FPS})'); ff.stdin.write(pg.screenshot(type='jpeg', quality=93))
        ff.stdin.close(); ff.wait(); br.close()

def cmd_render():
    dur, _, _ = timeline(); n = int(round(dur * FPS)); procs = CFG.get('procs', 2)
    cuts = [round(n * i / procs) for i in range(procs + 1)]
    ps = [subprocess.Popen([sys.executable, os.path.abspath(__file__), PROJ, '_rw', str(cuts[i]), str(cuts[i + 1]), f'part{i}']) for i in range(procs)]
    for p in ps:
        if p.wait(): raise SystemExit('render worker failed')
    wr(P('build', 'parts.txt'), ''.join(f"file 'part{i}.mp4'\n" for i in range(procs)))
    sh(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', P('build', 'parts.txt'), '-c', 'copy', P('build', 'nocap.mp4')])
    print('rendered', n, 'frames -> build/nocap.mp4')

# ---------------------------------------------------------------- voice
DEFAULT_PRON = [('−', ' minus '), ('≈', ' about '), ('≤', ' is at most '), ('≥', ' is at least '), ('→', ' to '), ('×', ' times '),
                (' = ', ' equals '), ('…', '.'), ('%', ' percent'), ('“', ''), ('”', ''), ("'s", "s")]
def spoken(t):
    pr = json.load(open(P('pronounce.json'), encoding='utf-8')) if os.path.exists(P('pronounce.json')) else {}
    for k, v in sorted(pr.items(), key=lambda kv: -len(kv[0])): t = t.replace(k, v)
    for a, b in DEFAULT_PRON: t = t.replace(a, b)
    t = re.sub(r'(\d),(\d)', r'\1 \2', t); t = re.sub(r'(\d)\.0\b', r'\1', t)
    return t

def cmd_voice():
    if CFG.get('external_audio'):
        dur = timeline()[0]; src = CFG['external_audio'] if os.path.isabs(CFG['external_audio']) else P(CFG['external_audio'])
        os.makedirs(P('build'), exist_ok=True)
        sh(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'apad=whole_dur={dur}', '-t', str(dur), '-ar', '44100', '-ac', '1', P('build', 'narration.wav')])
        print('using external audio', src); return
    dur, caps, ends = timeline(); V = CFG.get('voice', {}); voice = V.get('voice', 'slt'); SPD = V.get('speed', 1.1); MAXS = V.get('max_speed', 1.5); GAP = V.get('gap', .25)
    os.makedirs(P('build', 'tts'), exist_ok=True); info = []
    for i, (s, e, t) in enumerate(caps):
        tf = P('build', 'tts', f'{i}.txt'); wr(tf, spoken(t)); wav = P('build', 'tts', f'{i}.wav')
        sh(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'flite=textfile={tf}:voice={voice}', '-ar', '44100', wav])
        d = float(sh(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]))
        info.append((i, s, e, d))
    def send(t):
        for x in ends:
            if t < x: return x
        return dur
    sched = []; prev = 0
    for i, s, e, d in info:
        st = max(s, prev + GAP); lim = send(s) - .2; sp = SPD
        if st + d / sp > lim: sp = min(MAXS, d / max(.5, lim - st))
        en = st + d / sp; sched.append((i, round(st, 2), round(en, 2), round(sp, 3))); prev = en
        if en > lim + .01: print(f'WARNING cue {i}: voice ends {en:.1f}s past scene end {lim + .2:.1f}s - shorten the text')
    json.dump(sched, open(P('build', 'sched.json'), 'w'))
    ins = []; fl = []
    for k, (i, st, en, sp) in enumerate(sched):
        ins += ['-i', P('build', 'tts', f'{i}.wav')]
        fl.append(f'[{k}:a]atempo={sp},adelay={int(st * 1000)}|{int(st * 1000)},volume=1.6[a{k}]')
    mix = ''.join(f'[a{k}]' for k in range(len(sched))) + f'amix=inputs={len(sched)}:normalize=0,volume=-3dB,apad=whole_dur={dur},atrim=0:{dur}[m]'
    sh(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fl) + ';' + mix, '-map', '[m]', '-ar', '44100', '-ac', '1', P('build', 'narration.wav')])
    print('voice ok: build/narration.wav')

# ---------------------------------------------------------------- captions
def ts(x): return f"{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{x % 60:06.3f}"
def cmd_captions():
    dur, caps, ends = timeline()
    if not caps or CFG.get('captions') is False: print('captions: skipped (no cue text)'); return
    sched = json.load(open(P('build', 'sched.json')))
    lines = {'en': [c[2] for c in caps]}
    for f in glob.glob(P('captions.*.json')):
        lines[os.path.basename(f).split('.')[1]] = json.load(open(f, encoding='utf-8'))
    for lang, lst in lines.items():
        out = ['WEBVTT', '']
        for (i, st, en, sp), t in zip(sched, lst): out += [str(i + 1), f'{ts(st)} --> {ts(en)}', t, '']
        wr(P('dist', f'{SLUG}.{lang}.vtt'), '\n'.join(out))
    L = [f"{CFG.get('title', SLUG).upper()} - narration script (English)", 'Times are when each line starts in the video.', '']
    for (i, st, en, sp), c in zip(sched, caps): L.append(f'[{int(st // 60)}:{st % 60:05.2f}]  {c[2]}')
    wr(P('dist', f'{SLUG}_script.txt'), '\n'.join(L) + '\n'); print('captions:', ', '.join(lines))

# ---------------------------------------------------------------- mux
def cmd_mux():
    langs = [] if CFG.get('captions') is False else ['en'] + sorted(k for k in (os.path.basename(f).split('.')[1] for f in glob.glob(P('captions.*.json'))))
    wav = P('build', 'narration.wav'); os.makedirs(P('dist'), exist_ok=True)
    sh(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '128k', P('dist', f'{SLUG}_narration_en.mp3')])
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', P('build', 'nocap.mp4'), '-i', wav] + sum([['-i', P('dist', f'{SLUG}.{l}.vtt')] for l in langs], [])
    cmd += ['-map', '0:v', '-map', '1:a'] + sum([['-map', str(2 + k)] for k in range(len(langs))], [])
    cmd += ['-c:v', 'copy', '-af', f'apad=whole_dur={timeline()[0]}', '-c:a', 'aac', '-b:a', '160k', '-c:s', 'mov_text', '-metadata:s:a:0', 'language=eng']
    for k, l in enumerate(langs):
        lab, iso, _ = LANGS.get(l, (l, l, l)); cmd += [f'-metadata:s:s:{k}', f'language={iso}', f'-metadata:s:s:{k}', f'title={lab}']
    cmd += ['-movflags', '+faststart', P('dist', f'{SLUG}_narrated.mp4')]; sh(cmd); print('wrote dist/' + SLUG + '_narrated.mp4')

# ---------------------------------------------------------------- site
def cmd_site():
    langs = [] if CFG.get('captions') is False else ['en'] + sorted(os.path.basename(f).split('.')[1] for f in glob.glob(P('captions.*.json')))
    tracks = [{'lang': LANGS.get(l, (l, '', l))[2], 'label': LANGS.get(l, (l,))[0], 'file': f'{SLUG}.{l}.vtt'} for l in langs]
    conf = {'slug': SLUG, 'title': CFG.get('title', SLUG), 'subtitle': CFG.get('subtitle', ''), 'video': f'{SLUG}_narrated.mp4', 'tracks': tracks, 'storage': f'lesson-{SLUG}-v1'}
    html = rd(os.path.join(TPL, 'player.tpl.html'))
    labs = (rd(P('model.js')) + '\n' if os.path.exists(P('model.js')) else '') + rd(P('labs.js'))
    html = html.replace('/*__CONFIG__*/null', json.dumps(conf, ensure_ascii=False)).replace('/*__LABS__*/', labs)
    wr(P('dist', 'index.html'), html); shutil.copy(os.path.join(TPL, 'serve.py'), P('dist', 'serve.py')); print('wrote dist/index.html')

def cmd_zip():
    base = P('dist', f'{SLUG}_lesson'); tmp = P('build', 'zip'); shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp + '/lesson')
    for f in glob.glob(P('dist', '*')):
        if not f.endswith('.zip'): shutil.copy(f, tmp + '/lesson/')
    shutil.copytree(PROJ, tmp + '/source', ignore=shutil.ignore_patterns('build', 'dist', '__pycache__'))
    shutil.copy(__file__, tmp + '/source/build.py'); shutil.copytree(TPL, tmp + '/source/templates')
    wr(tmp + '/README.txt', f'Run:  cd lesson && python3 serve.py   then open http://localhost:8765/\nRebuild: python3 source/build.py source all\n')
    shutil.make_archive(base, 'zip', tmp); print('wrote', base + '.zip')

if __name__ == '__main__':
    cmd = sys.argv[2] if len(sys.argv) > 2 else 'check'; a = sys.argv[3:]
    if cmd == '_rw': cmd_render_worker(int(a[0]), int(a[1]), a[2])
    elif cmd == 'shot': cmd_shot([float(x) for x in a])
    elif cmd == 'all':
        for c in ['check', 'html', 'render', 'voice', 'captions', 'mux', 'site', 'zip']: globals()['cmd_' + c]()
    else: globals()['cmd_' + cmd]()
