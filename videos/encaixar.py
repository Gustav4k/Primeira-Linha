"""Separa em falas uma narração contínua: python encaixar.py <lang> <voz.wav> <palavras.json>, com [[início, fim, palavra]] de um transcritor.
Sai ../.voz/longas/<lang>/NN.wav e deixas.json; narrar.py usa esses arquivos quando existem."""
import sys, json, re, difflib, pathlib, shutil, unicodedata
import numpy as np, soundfile as sf
AQUI = pathlib.Path(__file__).resolve().parent; R = 24000
UN = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(); DE = '. . vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(); CE = '. cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split()
extenso = lambda n: UN[n] if n < 20 else 'cem' if n == 100 else DE[n // 10] + (' e ' + UN[n % 10] if n % 10 else '') if n < 100 else CE[n // 100] + (' e ' + extenso(n % 100) if n % 100 else '')
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', re.sub(r'(?<!\d)\d{1,3}(?!\d)', lambda m: extenso(int(m[0])), s.lower())).encode('ascii', 'ignore').decode())
def main(l, wav, palavras):
    from narrar import roteiros
    falas = [[norm(p) for p in f.split('|')] for c in roteiros()[l]['cenas'] for f in c['falas']]; texto = ''.join(p for f in falas for p in f)
    a, r = sf.read(wav); assert r == R, r; a = a if a.ndim == 1 else a.mean(1); a = a / abs(a).max() * .8
    ouvido = ''; hora = []
    for i, f, w in json.loads(pathlib.Path(palavras).read_text('utf8')): w = norm(w); ouvido += w; hora += [i + (f - i) * (k + .5) / len(w) for k in range(len(w))]
    par = {b.a + k: hora[b.b + k] for b in difflib.SequenceMatcher(None, texto, ouvido, False).get_matching_blocks() for k in range(b.size) if b.size > 2}; ks = np.array(sorted(par)); ts = np.array([par[k] for k in ks])
    e = np.sqrt(np.convolve(a ** 2, np.ones(480) / 480, 'same')); q = np.r_[False, e < .012, False]; b = np.flatnonzero(np.diff(q.astype(int))).reshape(-1, 2) / R; b = b[b[:, 1] - b[:, 0] > .1]; meio = b.mean(1); dur = b[:, 1] - b[:, 0]
    def pausa(c):   # a pausa mais longa entre a última letra ouvida de um trecho e a primeira do seguinte
        i = int(np.searchsorted(ks, c)); ta, tb = ts[i - 1], ts[min(i, len(ts) - 1)]; w = np.flatnonzero((meio > ta - .2) & (meio < tb + .25)); return (b[w[dur[w].argmax()]] if len(w) else None), (ta + tb) / 2
    fim = np.cumsum([sum(map(len, f)) for f in falas]); corte = [0]; ruins = []
    for k, c in enumerate(fim[:-1]):
        z, t = pausa(c)
        if z is None: ruins.append(k); y = e[int((t - .3) * R):int((t + .3) * R)]; corte.append(t - .3 + int(y.argmin()) / R)
        else: corte.append(float(z.mean()))
    corte.append(len(a) / R); assert all(x < y for x, y in zip(corte, corte[1:])), corte
    d = AQUI.parent / '.voz' / 'longas' / l; shutil.rmtree(d, ignore_errors=True); d.mkdir(parents=True); dx = []
    for k, f in enumerate(falas):
        A, B = int(corte[k] * R), int(corte[k + 1] * R); v = np.flatnonzero(e[A:B] > .012); i0 = max(0, v[0] - 900); t = a[A:B][i0:v[-1] + 1800].copy(); n = min(240, len(t) // 4); t[:n] *= np.linspace(0, 1, n); t[-n:] *= np.linspace(1, 0, n); sf.write(d / f'{k:02}.wav', t, R)
        ini = (A + i0) / R; c = fim[k] - sum(map(len, f)); y = [0]
        for p in f[:-1]: c += len(p); z, m = pausa(c); y.append(round(float(np.clip((m if z is None else z[1]) - ini, y[-1] + .1, len(t) / R - .05)), 3))
        dx.append(y)
    (d / 'deixas.json').write_text(json.dumps(dx)); print(l, len(falas), 'falas', 'ouvido %.1f%%' % (100 * len(par) / len(texto)), 'sem pausa', ruins, 'trechos não ouvidos', [(k, texto[x:y]) for x, y in zip(np.r_[-1, ks] + 1, np.r_[ks, len(texto)]) if y - x > 9 for k in [int(np.searchsorted(fim, x, 'right'))]])
if __name__ == '__main__': main(*sys.argv[1:4])
