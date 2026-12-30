"""Trilha e efeitos: python som.py js [python ...]. Instrumentos gravados (CC0) + ruídos presos a eventos.json, com a música abaixando sob a voz.
SONS = pasta das gravações (baixo, guitarra, vcsl); as fontes estão em LICENCAS-DE-TERCEIROS.md."""
import sys, os, json, re, subprocess, pathlib, functools
import ruidos as Q
from ruidos import np, R, T, filtro, rui, modos, sorte, fftconvolve, wavfile, pingo, tecla, madeira, vassoura, estalo, pedal, prato
AQUI = pathlib.Path(__file__).resolve().parent
S = pathlib.Path(os.environ.get('SONS', AQUI.parent.parent / 'GHMusic-videos/01-velocidade/sons'))

def ler(f):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '1', '-ar', str(R), '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    return x[max(0, int(np.argmax(abs(x) > abs(x).max() * .06)) - 96):]
def grupo(*p):
    r = [x / abs(x).max() for q in p for x in map(ler, sorted(S.glob(q)))]; assert r, p; return r
I = {'grave': grupo('vcsl/Cajon_hit1_f_*', 'vcsl/Cajon_hit1_mp*'), 'tapa': grupo('vcsl/Cajon_hit3_mp*', 'vcsl/Cajon_hit3_f_*'), 'dedo': grupo('vcsl/Cajon_hit2_mp*', 'vcsl/Cajon_hit3_p_*'),
     'bumbo': grupo('vcsl/BDrumNew_hit_v5*'), 'desce': grupo('vcsl/Mid_ShakerHighFaster_Down*'), 'sobe': grupo('vcsl/Mid_ShakerHighFaster_Up*'), 'pand': grupo('vcsl/Tamb1_Hit_v1*'), 'muda': grupo('guitarra/muted*')}
NOTA = {'c': 0, 'd': 2, 'eb': 3, 'e': 4, 'gb': 6, 'g': 7, 'a': 9}
def banco(pad, des):
    B = {}
    for f in sorted(S.glob(pad)): m = re.match(r'([a-g]b?)(\d)_', f.name); B[12 * (int(m[2]) + 1) + NOTA[m[1]] + des] = ler(f)
    for q, x in B.items():   # mede quanto a gravação está fora da nota
        y = x[int(.03 * R):int(.45 * R)]; F = abs(np.fft.rfft(y * np.hanning(len(y)), 2 ** 19)); fr = np.fft.rfftfreq(2 ** 19, 1 / R); f0 = 440 * 2 ** ((q - 69) / 12)
        k = (fr > f0 * .95) & (fr < f0 * 1.05); B[q] = (x / abs(x).max(), 12 * np.log2(fr[k][F[k].argmax()] / f0))
    return B
B = {'baixo': banco('baixo/*_f_rr1.wav', -12), 'gt': banco('guitarra/*_mf_rr1.wav', 0)}
@functools.lru_cache(800)
def nota(b, m, d):
    q = min(B[b], key=lambda k: abs(k - m)); x, fora = B[b][q]; r = 2 ** ((m - q - fora) / 12); n = min(int((d + .06) * R), int(len(x) / r) - 2)
    return np.interp(np.arange(n) * r, np.arange(len(x)), x) * np.clip((n - np.arange(n)) / (.06 * R), 0, 1)

def vento(d, a, z, pico=.7):   # passagem de ar: ruído cuja cor anda
    t = T(d); u = t / d; r = rui(t); y = np.zeros(len(t))
    for i, f in enumerate(np.geomspace(a, z, 7)): y += filtro(r, 'bandpass', [f * .75, f * 1.35]) * np.exp(-((u * 6 - i) / .9) ** 2)
    return y * np.where(u < pico, (u / pico) ** 2, ((1 - u) / (1 - pico)) ** 1.4)
def baque(f=70, d=.4): t = T(d); return np.sin(2 * np.pi * (f * t + f * .09 * (1 - np.exp(-t * 26)))) * np.exp(-t * 11) + .3 * filtro(rui(t), 'lowpass', 700) * np.exp(-t * 40)
def bloco(): f = sorte.uniform(120, 230); t = T(.2); return modos(t, ((f, 1, 24), (f * 2.3, .4, 46), (f * 3.9, .2, 80))) + .35 * filtro(rui(t), 'bandpass', [500, 3200]) * np.exp(-t * 120)
def papel(): t = T(.16); u = t / .16; return filtro(rui(t), 'bandpass', [1400, 6500]) * np.sin(np.pi * u ** .4) ** 3
def moeda(): t = T(.4); return modos(t, ((1980, 1, 11), (2970, .5, 14), (5230, .2, 30)))

# levada, compasso (tempos) e acordes por linguagem: (graus do baixo, tipo)
M, m, D7, M7, m7 = (0, 4, 7), (0, 3, 7), (0, 4, 10), (0, 4, 11), (0, 3, 10)
MUSICA = {
    'js': ('estrada', 4, [(0, M), (7, M), (9, m), (5, M)]), 'python': ('passeio', 4, [(0, M7), (9, m7), (2, m7), (7, D7)]), 'html': ('estrada', 4, [(0, M), (5, M), (0, M), (7, M)]),
    'css': ('valsa', 3, [(0, M7), (5, M7), (2, m7), (7, D7)]), 'ts': ('bossa', 4, [(0, M7), (2, m7), (4, m7), (7, D7)]), 'sql': ('passeio', 4, [(0, m7), (5, m7), (10, D7), (3, M7)]),
    'java': ('bossa', 4, [(0, m7), (5, m7), (7, D7), (0, m7)]), 'c': ('passeio', 4, [(0, m7), (0, m7), (5, m7), (7, D7)]), 'cpp': ('estrada', 4, [(0, m), (8, M), (3, M), (10, M)]),
    'csharp': ('estrada', 4, [(0, M), (9, m), (5, M), (7, M)]), 'php': ('valsa', 3, [(0, M), (9, m), (5, M), (7, D7)]), 'go': ('bossa', 4, [(0, M7), (9, m7), (5, M7), (7, D7)])}

def fazer(L):
    P = AQUI / 'saida' / L; E = json.loads((P / 'eventos.json').read_text('utf8')); tempo = json.loads((P / 'tempo.json').read_text('utf8')); D = tempo['dur']; N = int(D * R)
    src = (AQUI / 'roteiros' / f'{L}.js').read_text('utf8'); bpm = float(re.search(r'ritmo:\s*([\d.]+)', src)[1]); tom = int(re.search(r'tom:\s*(-?\d+)', src)[1])
    global sorte; Q.sorte = sorte = np.random.default_rng(len(L) * 100 + sum(map(ord, L))); Q.N = N
    def fita(): Q.seco, Q.sala = np.zeros((N, 2)), np.zeros((N, 2))
    def fecha(molha):
        t = T(.55); ir = np.stack([filtro(rui(t), 'bandpass', [250, 6500]) * np.exp(-t * 12) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0))
        return Q.seco + molha * np.stack([fftconvolve(Q.sala[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
    por = lambda *a: Q.por(*a)
    vez = {}
    def b(n, t, g, pan=0, env=.18): vez[n] = vez.get(n, -1) + 1; por(I[n][vez[n] % len(I[n])][:int(R * 1.1)], t, g, pan, env)

    # --- música
    fita(); lev, tp, acordes = MUSICA[L]; q = 60 / bpm; comp = q * tp; cenas = tempo['cenas']; fim = D - 2.6
    raiz = lambda g: 28 + (tom + 12 + g - 4) % 12   # do mi grave para cima, onde o baixo soa bem
    def baixo(t, n, d, g=1): por(nota('baixo', n, round(d, 3)), t, .55 * g, 0, .06)
    def acorde(t, g, ty, d, v, pan=-.3, passo=.011):
        r = 52 + (tom + g) % 12
        for j, k in enumerate(ty): n = r + k; por(nota('gt', n - 12 if n > 66 else n, round(d, 3)), t + j * passo, .2 * v, pan, .28)
    def cena(t): return next((i for i, z in enumerate(cenas) if t < z['t1']), len(cenas) - 1)
    swing = q * .165 if lev == 'passeio' else 0
    n = 0
    while n * comp < fim - .2:
        t0 = n * comp; i = cena(t0 + .1); g, ty = acordes[n % 4]; prox = raiz(acordes[(n + 1) % 4][0]); r = raiz(g)
        cheio = (1, 2, 1, 2, 2, 0)[i % 6] if n > 1 else 0    # cada cena muda a densidade: respiro, meio, cheio
        vira = cena(t0 + comp + .1) != i and n % 2            # virada antes da cena nova
        t = lambda k: t0 + k * q + (swing if k % 1 else 0)
        if t0 + comp > fim: cheio = 0
        if lev == 'passeio':
            passos = [r, r + ty[1], r + 7, prox + (1 if n % 2 else -1)]
            for k, x in enumerate(passos):
                if cheio or k % 2 == 0: baixo(t(k), x, q * .92, .9 if k else 1)
            for k in range(4):
                por(vassoura(.13), t(k), .05 + .03 * (k % 2), .25, .2)
                if cheio == 2: por(prato(.16, 20), t(k), .05, .35, .2); k % 2 and por(prato(.12, 24), t(k + .5), .035, .35, .2)
                if k % 2 and cheio: por(estalo(), t(k), .20, .2, .4)
            if cheio: b('grave', t(0), .22); b('dedo', t(2.5), .09, -.2); acorde(t(1.5), g, ty, q * .5, .7); n % 2 and acorde(t(3), g, ty, q * .4, .5)
        elif lev == 'estrada':
            for k in np.arange(0, 4, .5):
                if cheio == 2 or k % 2 == 0: baixo(t(k), r if k < 3.5 else prox - 2, q * (.42 if cheio == 2 else 1.6), .8 if k % 1 else .95)
                b('desce' if k % 1 == 0 else 'sobe', t(k), .10 if k % 2 == 1 else .06, .4)
                if cheio: b('muda', t(k), .055 if k % 1 else .08, -.45)
            if cheio:
                b('grave', t(0), .36); b('grave', t(2.5), .24); b('tapa', t(1), .22); b('tapa', t(3), .24)
                acorde(t(0), g, ty, q * 1.7, .7); acorde(t(2.5), g, ty, q * .9, .5)
            else: acorde(t(0), g, ty, q * 3, .8)
        elif lev == 'valsa':
            baixo(t(0), r, q * (.9 if cheio else 2.4)); cheio == 2 and baixo(t(2), r + 7 if n % 2 else prox - 1, q * .8, .6)
            for k in (1, 2): acorde(t(k), g, ty, q * .55, .65 if k == 1 else .5); por(vassoura(.15), t(k), .07, .25, .2)
            if cheio: b('grave', t(0), .28); b('dedo', t(1), .10, -.2); b('dedo', t(2), .12, -.2); b('desce', t(2.5), .05, .4)
            if cheio == 2: por(prato(.2, 16), t(0), .05, .35, .2); por(estalo(), t(2), .14, .2, .4)
        else:   # bossa
            for k, x, d in ((0, r, 1.4), (1.5, r + 7 if r < 36 else r - 5, .45), (2, r + 7 if r < 36 else r - 5, 1.4), (3.5, prox, .4)):
                if cheio or k % 2 == 0: baixo(t(k), x, q * d, .85)
            for k in ((0, 1, 2.5) if n % 2 else (.5, 1.5, 3)): acorde(t(k), g, ty, q * .6, .7)
            for k in np.arange(0, 4, .5): b('desce' if k % 1 == 0 else 'sobe', t(k), .08 if k % 1 == 0 else .05, .4)
            if cheio:
                for k in ((0, 1.5, 3) if n % 2 else (1, 2)): por(madeira(900), t(k), .16, -.35, .3)
                b('grave', t(0), .22); b('grave', t(2), .2)
            if cheio == 2: b('pand', t(3.5), .06, .3)
        if vira and cheio:
            for j, k in enumerate(np.arange(tp - 1, tp, .25)): b('dedo', t0 + k * q, .12 + .05 * j, -.3 + .2 * j)
        n += 1
    r = raiz(0); ty = acordes[0][1]; F = n * comp if n * comp < D - 1.6 else fim   # acorde final, deixado soar
    baixo(F, r, 1.6, .9); acorde(F, 0, ty, 1.7, 1, -.2, .03); b('grave', F, .3); por(prato(.7, 5), F, .06, .3)
    musica = fecha(.75)

    # --- efeitos presos à imagem (mao=0)
    fita(); fx = lambda x, t, g, pan=0, env=.25: Q.por(x, t, g, pan, env, 0); lado = lambda: float(np.clip(sorte.normal() * .3, -.6, .6)); teclas = 0
    ESC = (0, 2, 4, 7, 9, 12, 14, 16)
    for e in E:
        k, t, v = e['n'], e['t'], float(e.get('v') or 0); v1 = v if v else .8
        if k == 'tecla': teclas += 1; fx(tecla(sorte.uniform(1500, 3000)), t, .16 * sorte.uniform(.6, 1), .1, .15)
        elif k == 'clique': fx(tecla(3200), t, .5); fx(tecla(1900), t + .07, .3)
        elif k == 'pingo': fx(pingo(330 * 2 ** (ESC[int(v * 7.99) % 8] / 12)), t, .13, lado())
        elif k == 'pop': fx(pingo(300 * 2 ** (sorte.choice(ESC[:5]) / 12)), t, .16, lado()); fx(tecla(1500), t, .16)
        elif k in ('baque', 'cai', 'pouso'): fx(baque({'baque': 72, 'cai': 85, 'pouso': 115}[k], .34), t, {'baque': .30, 'cai': .3, 'pouso': .18}[k] * v1)
        elif k == 'peca': fx(baque(105, .22), t, .2 * v1); fx(tecla(1200), t, .3)
        elif k == 'bloco': fx(bloco(), t, .22 * v1, lado())
        elif k == 'carta': fx(papel(), t, .16 * v1, lado()); fx(baque(150, .12), t + .1, .12)
        elif k == 'marca': fx(papel(), t, .10); fx(madeira(760), t, .14)
        elif k == 'troca': fx(vento(.3, 700, 3200), t - .1, .13); fx(tecla(1700), t + .12, .22)
        elif k in ('entra', 'vento', 'salto'): fx(vento(.34, 350, 1900) if k != 'salto' else vento(.3, 500, 2800), t, .11 * v1)
        elif k == 'passa': fx(vento(.75, 260, 2600, .62), t - .28, .22); fx(baque(60, .5), t + .22, .16)
        elif k == 'titulo': fx(baque(64, .5), t, .26 * v1); fx(bloco(), t, .16, lado())
        elif k == 'certo': [fx(madeira(f), t + j * .085, .26) for j, f in enumerate((880, 1320))]; fx(pingo(660), t + .085, .08)
        elif k == 'erro': [fx(baque(f, .2), t + j * .12, .32) for j, f in enumerate((120, 88))]; fx(tecla(700), t, .4)
        elif k == 'liga': fx(tecla(900), t, .5); fx(vento(.5, 200, 1500, .8), t, .1)
        elif k == 'digita': [fx(tecla(sorte.uniform(1500, 3000)), t + j * .06, .13, .1, .15) for j in range(9)]
        elif k == 'moeda': fx(moeda(), t, .07); fx(moeda() * .6, t + .07, .07)
        elif k == 'nota': fx(nota('gt', 60 + int(v), .6), t, .22, 0, .3)
        elif k == 'festa': fx(baque(80, .4), t, .3); [fx(papel(), t + .05 * j, .1, lado()) for j in range(8)]
        elif k == 'marcaFinal': fx(baque(55, .8), t, .4); fx(vento(.6, 300, 3000, .5), t - .28, .16)
        else: raise SystemExit(f'evento sem som: {k}')
    ruido = fecha(.7)

    # --- mistura: a voz manda, a música abre quando ela para
    rv, voz = wavfile.read(P / 'voz.wav'); voz = voz.astype(float) / 32768; voz = voz if voz.ndim == 1 else voz.mean(1)
    voz = np.interp(np.arange(int(len(voz) * R / rv)) * rv / R, np.arange(len(voz)), voz); voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
    voz = filtro(voz, 'highpass', 75); voz /= np.sqrt((voz[abs(voz) > .02] ** 2).mean())
    passo = 480; fala = np.sqrt(np.add.reduceat(voz ** 2, np.arange(0, N, passo)) / passo) > .12
    e = np.zeros(len(fala)); a = 0.
    for i in range(len(fala)):   # abaixa rápido, volta devagar; olha 120 ms à frente
        alvo = 1. if fala[i:i + 12].any() else 0.; a += (alvo - a) * (.16 if alvo > a else .028); e[i] = a
    e = np.interp(np.arange(N), np.arange(len(e)) * passo, e)[:, None]
    nivel = lambda x: np.sqrt((x ** 2).mean()); musica *= .16 / nivel(musica)
    fundo = musica * (1 - .62 * e) * 1.35 + ruido * (1 - .35 * e) * .85
    x = fundo + (voz * .72)[:, None] / np.sqrt(2) * 1.0
    x = np.stack([filtro(x[:, c], 'highpass', 32) for c in (0, 1)], 1); x *= np.clip((D - np.arange(N) / R) / .4, 0, 1)[:, None]
    s = np.repeat(fala, passo)[:N]; folga = 20 * np.log10(nivel((voz * .72 / np.sqrt(2))[s]) / nivel(fundo[s].mean(1)))
    w = P / 'som.wav'
    def lufs(): o = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(w), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; return [float(re.findall(p, o)[-1]) for p in (r'I:\s+(-?[\d.]+) LUFS', r'Peak:\s+(-?[\d.]+) dBFS')]
    G = .5 / abs(x).max(); TETO = 10 ** (-2.5 / 20)
    for _ in range(3): wavfile.write(w, R, (TETO * np.tanh(x * G / TETO) * 32767).astype(np.int16)); l, p = lufs(); G *= 10 ** ((-19.5 - l) / 20)
    print(f'{L}: {D:.1f} s, {l} LUFS, pico {p}, voz {folga:.1f} dB acima do fundo, {lev}'); assert -21 <= l <= -18.5 and folga > 9, 'mistura fora do alvo'
for L in sys.argv[1:]: fazer(L)
