# Resolve todas as aulas dentro do app: a resposta precisa passar, o começo precisa falhar, e o exemplo precisa mostrar o que promete.
# Uso: python testes/aulas.py [linguagens...]
import sys
from util import abrir
langs = sys.argv[1:]
with abrir() as g:
    ruins = g.evaluate('''async langs => {
      const ruins = [], norma = t => t.split('\\n').map(l => l.trimEnd()).join('\\n').trim();
      for (const t of TRILHAS) {
        if (langs.length && !langs.includes(t.lang)) continue;
        desligarMotores(t.lang);
        for (const bruta of t.aulas) {
          const a = { testes: [], ...bruta };
          const diz = (o, r) => ruins.push(`${a.id} ${o}: ${JSON.stringify({ e: r.erro, t: r.testes, s: (r.saida || []).slice(0, 8) })}`);
          if (!a.dicas?.length || !a.porque?.length) ruins.push(a.id + ' sem ajuda');
          if (a.tipo !== 'adivinhar') {
            const r = await corrigir(a, a.resposta); if (r.erro || !r.testes.every(Boolean)) diz('resposta', r);
            const c = await corrigir(a, a.inicio); if (!c.erro && c.testes.every(Boolean)) diz('começo já passa', c);
          } else if (!a.html && t.lang !== 'html' && t.lang !== 'css') {
            const r = await corrigir(a, a.codigo); if (r.erro || norma(r.saida.join('\\n')) !== norma(a.resposta)) diz('palpite', r);
            if (a.opcoes && !a.opcoes.includes(a.resposta)) ruins.push(a.id + ' opções');
          }
          if (a.exemplo.sai && !a.html) { const r = await corrigir({ ...a, testes: [] }, a.exemplo.codigo); if (r.erro || norma(r.saida.join('\\n')) !== norma(a.exemplo.sai)) diz('exemplo', r); }
        }
      }
      return ruins;
    }''', langs)
    print(' '.join(langs) or 'todas', 'OK' if not ruins else '\n'.join(ruins))
    if g.erros: print('erros na tela:', g.erros[:5])
    sys.exit(bool(ruins or g.erros))
