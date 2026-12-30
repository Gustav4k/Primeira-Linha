"""Grava a narração e marca os tempos: python narrar.py [langs]. Usa os modelos Kokoro de ../.voz (não vão para o app).
Sai saida/<lang>/voz.wav e saida/<lang>/tempo.json {dur, cenas:[{t0,t1,falas:[[deixas]]}], legendas:[[a,b,texto]]}."""
import sys, json, re, subprocess, hashlib, pathlib, os
import numpy as np, soundfile as sf
AQUI = pathlib.Path(__file__).resolve().parent; VOZ = AQUI.parent / '.voz'; R = 24000
# Como se fala (só para a voz; a legenda mostra o texto do roteiro)
FALA = {'C sharp': 'cê xarp', 'cê sharp': 'cê xarp', 'H ref': 'agá réf', 'H um': 'agá um', 'cê aut': 'ci áut', 'UL': 'u éle', 'LI': 'éle í', 'FMT': 'éfe eme tê', 'SELECT': 'select',
        'Van': 'van', 'Python três': 'Python três', 'HTML cinco': 'agá tê eme éle cinco', 'PHP oito': 'pê agá pê oito'}
SOM = {'JavaScript': 'dʒˌavaskrˈipt', 'Java': 'dʒˈavæ', 'TypeScript': 'tˌaɪpskrˈipt', 'Python': 'pˈaɪtoŋ', 'Netscape': 'nˈɛtskeɪp', 'Eich': 'ˈaɪk', 'Node': 'nˈoʊd', 'print': 'prˈint', 'printf': 'prˌintˈɛfi', 'else': 'ˈɛls',
       'range': 'xˈeɪndʒ', 'import': 'ˈimpoɾt', 'str': 'ˌɛsy tˌe ˈɛxe', 'Berners': 'bˈɛɾneɾs', 'Lee': 'lˈi', 'Håkon': 'hˈokon', 'Lie': 'lˈi', 'padding': 'pˈadiŋ', 'gap': 'ɡˈɛp', 'justify': 'dʒˈʌstifaɪ', 'content': 'kˈontent',
       'center': 'sˈenteɾ', 'media': 'mˈidʒiæ', 'Hejlsberg': 'hˈaɪlsbeɾɡ', 'number': 'nˈʌmbeɾ', 'type': 'tˈaɪp', 'select': 'selˈɛkt', 'where': 'wˈɛɾ', 'order': 'ˈɔɾdeɾ', 'by': 'bˈaɪ', 'limit': 'lˈimit', 'join': 'dʒˈɔɪn',
       'update': 'ˈʌpdeɪt', 'Update': 'ˈʌpdeɪt', 'SQLite': 'ˌɛsykˌeˈɛly lˈaɪt', 'Chamberlin': 'ʃˈeɪmbeɾlin', 'Boyce': 'bˈɔɪs', 'Raymond': 'xˈeɪmond', 'James': 'dʒˈeɪms', 'Gosling': 'ɡˈɔzliŋ', 'Oak': 'ˈoʊk', 'Minecraft': 'mˈaɪnkraft',
       'bytecode': 'bˈaɪtkoʊd', 'System': 'sˈisteŋ', 'out': 'ˈaʊt', 'line': 'lˈaɪn', 'Line': 'lˈaɪn', 'Int': 'ˈint', 'Double': 'dˈʌboʊ', 'string': 'strˈiŋ', 'new': 'nˈiu', 'Main': 'mˈeɪn', 'main': 'mˈeɪn', 'Dennis': 'dˈɛnis', 'Ritchie': 'xˈitʃi',
       'Bell': 'bˈɛl', 'Unix': 'jˈuniks', 'Bjarne': 'bjˈaɾni', 'Stroustrup': 'strˈoʊstrup', 'vector': 'vˈɛktoɾ', 'Push': 'pˈuʃ', 'back': 'bˈɛk', 'Sort': 'sˈɔɾt', 'Unreal': 'ʌnxˈiʊ', 'Unity': 'jˈuniti', 'Write': 'xˈaɪt', 'Using': 'jˈuziŋ',
       'time': 'tˈaɪm', 'delta': 'dˈɛʊtæ', 'WordPress': 'wˈɔɾdpres', 'Rasmus': 'xˈazmus', 'Lerdorf': 'lˈɛɾdoɾf', 'Personal': 'pˈɛɾsonaʊ', 'Page': 'pˈeɪdʒ', 'echo': 'ˈɛkoʊ', 'Docker': 'dˈɔkeɾ', 'Kubernetes': 'kubeɾnˈɛtis', 'goroutines': 'ɡoʊxutʃˈins',
       'Robert': 'xˈɔbeɾt', 'Pike': 'pˈaɪk', 'Monty': 'mˈonti', 'Google': 'ɡˈuɡoʊ', 'Print': 'prˈint', 'Print': 'prˈint', 'Return': 'xitˈʌɾn', 'const': 'kˈonst', 'Const': 'kˈonst', 'Let': 'lˈɛt', 'let': 'lˈɛt', 'Oak': 'ˈoʊk', 'Input': 'ˈinput', 'Select': 'selˈɛkt',
       'Order': 'ˈɔɾdeɾ', 'Gap': 'ɡˈɛp', 'Justify': 'dʒˈʌstifaɪ', 'display': 'displˈeɪ', 'flex': 'flˈɛks', 'desc': 'dˈɛsk', 'Android': 'ˈɛndɾɔɪd', 'transition': 'tranzˈiʃon', 'foreach': 'foɾˈitʃ', 'Windows': 'wˈindous', 'Microsoft': 'mˈaɪkrosoft', 'Wium': 'vˈium'}
PAL = re.compile(r'\b(' + '|'.join(sorted(map(re.escape, SOM), key=len, reverse=True)) + r')\b')
def fonemas(k, texto):
    for a, b in sorted(FALA.items(), key=lambda x: -len(x[0])): texto = re.sub(r'\b' + re.escape(a) + r'\b', b, texto)
    o = []; i = 0
    for m in PAL.finditer(texto):   # cada termo entra com os seus fonemas; o resto passa pelo espeak
        o += [(texto[i:m.start()], 0), (SOM[m[0]], 1)]; i = m.end()
    o.append((texto[i:], 0)); s = ''
    for t, pronto in o:
        if pronto: s += t; continue
        if not re.search(r'\w', t): s += t; continue
        a = re.match(r'\s*[^\w\s]*\s*', t)[0]; z = re.search(r'\s*$', t)[0]
        s += a + k.tokenizer.phonemize(t[len(a):].strip(), 'pt-br').strip() + z
    return re.sub(r'\s+', ' ', s).strip()
def roteiros():
    js = "global.ROTEIROS={};const fs=require('fs');for(const f of fs.readdirSync('roteiros'))require('./roteiros/'+f);process.stdout.write(JSON.stringify(ROTEIROS))"
    return json.loads(subprocess.run(['node', '-e', js], cwd=AQUI, capture_output=True, check=True).stdout.decode('utf8'))
LEG = {'H ref': 'href', 'H um': 'h1', 'C sharp': 'C#', 'cê sharp': 'cê sharp', 'C mais mais': 'C++', 'cê aut': 'cout', 'por cento D': '%d', 'barra N': '\\n', 'E comercial': '&', 'Console Write Line': 'Console.WriteLine', 'console log': 'console.log', 'System out print line': 'System.out.println', 'print line': 'Println', 'Print line': 'Println', 'HTML cinco': 'HTML5', 'PHP oito': 'PHP 8', 'Python três': 'Python 3'}
def main(quais):
    import onnxruntime as ort; from kokoro_onnx import Kokoro
    o = ort.SessionOptions(); o.intra_op_num_threads = 5; k = None if all((VOZ / 'longas' / l).exists() for l in quais or roteiros()) else Kokoro.from_session(ort.InferenceSession(str(VOZ / 'kokoro-v1.0.onnx'), o, providers=['CPUExecutionProvider']), str(VOZ / 'voices-v1.0.bin'))
    guarda = VOZ / 'falas'; guarda.mkdir(exist_ok=True); RT = roteiros()
    for l in quais or RT:
        r = RT[l]; t = 0; pedacos = []; cenas = []; legs = []; longa = VOZ / 'longas' / l; pronta = json.loads((longa / 'deixas.json').read_text()) if longa.exists() else None; nf = 0   # voz de fora, já separada por encaixar.py
        for n, c in enumerate(r['cenas']):
            c0 = t; t += 1.5 if n == 0 else .75; falas = []
            for f in c['falas']:
                partes = [p.strip() for p in f.split('|')]
                if pronta: a, _ = sf.read(longa / f'{nf:02}.wav'); d = len(a) / R; deixas = [t + x for x in pronta[nf]]; nf += 1
                else:
                    fs = [fonemas(k, p) for p in partes]; ph = ' '.join(fs); h = guarda / (hashlib.sha1((r['voz'] + ph).encode()).hexdigest()[:16] + '.wav')
                    if not h.exists(): a, _ = k.create(ph, voice=r['voz'], speed=.97, lang='pt-br', is_phonemes=True); sf.write(h, a, R)
                    a, _ = sf.read(h); e = np.sqrt(np.convolve(a ** 2, np.ones(960) / 960, 'same')); vivo = np.flatnonzero(e > .008); a = a[max(0, vivo[0] - 700):vivo[-1] + 1500]; e = np.sqrt(np.convolve(a ** 2, np.ones(1200) / 1200, 'same')); d = len(a) / R
                    peso = [len(re.sub(r'[ˈˌ ]', '', x)) + 2.5 * len(re.findall(r'[,.!?:;]', x)) for x in fs]; ac = np.cumsum([0] + peso) / sum(peso) * d; deixas = [t]
                    for x in ac[1:-1]:   # a deixa cai na pausa mais funda perto do ponto previsto
                        i0, i1 = int(max(.05, x - .4) * R), int(min(d - .05, x + .4) * R); z = e[i0:i1] + .02 * abs(np.arange(i0, i1) / R - x); deixas.append(t + max((i0 + int(z.argmin())) / R + .05, deixas[-1] - t + .1))
                falas.append([round(x, 3) for x in deixas]); pedacos.append((t, a))
                for i, p in enumerate(partes):   # legenda: até 80 letras por vez, cortada em pontuação
                    ini = deixas[i]; fim = deixas[i + 1] if i + 1 < len(partes) else t + d; ls = ['']
                    for x, y in LEG.items(): p = re.sub(r'\b' + re.escape(x) + r'\b', lambda _: y, p)
                    for s in re.findall(r'[^,.!?:;]+[,.!?:;]*\s*', p):
                        for w in (re.findall(r'\S+\s*', s) if len(s) > 84 else [s]): ls.append(w) if ls[-1] and len(ls[-1] + w) > 84 else ls.__setitem__(-1, ls[-1] + w)
                    tot = sum(map(len, ls)); q = ini
                    for s in ls: q2 = q + (fim - ini) * len(s) / tot; legs.append([round(q, 3), round(q2, 3), s.strip()]); q = q2
                t += d + .38
            t += 4.2 if n == len(r['cenas']) - 1 else .55; cenas.append({'t0': round(c0, 3), 't1': round(t, 3), 'falas': falas})
        # junta legendas curtinhas com a vizinha
        j = []
        for a, b, s in legs:
            if j and len(j[-1][2]) + len(s) < 80 and a - j[-1][1] < .15 and (b - a < 1.3 or j[-1][1] - j[-1][0] < 1.3): j[-1][1] = b; j[-1][2] += ' ' + s
            else: j.append([a, b, s])
        v = np.zeros(int((t + .1) * R), np.float32)
        for q, a in pedacos: i = int(q * R); v[i:i + len(a)] += a[:len(v) - i]
        d = AQUI / 'saida' / l; d.mkdir(parents=True, exist_ok=True); sf.write(d / 'voz.wav', v, R)
        (d / 'tempo.json').write_text(json.dumps({'dur': round(t, 3), 'cenas': cenas, 'legendas': j}, ensure_ascii=False), 'utf8'); print(l, f'{int(t // 60)}:{t % 60:04.1f}', len(j), 'legendas', flush=True)
if __name__ == '__main__': main(sys.argv[1:])
