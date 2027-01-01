# Resolve todas as aulas dentro do app: a resposta precisa passar, o começo precisa falhar, e o exemplo precisa mostrar o que promete.
# Os códigos de tentativas.js também entram: os errados precisam ser recusados e os outros jeitos certos precisam passar.
# Uso: python testes/aulas.py [linguagens...]
import sys
from pathlib import Path
from util import abrir
langs = sys.argv[1:]
with abrir() as g:
    g.evaluate('t => { window.TENTATIVAS = (0, eval)(t) }', (Path(__file__).parent / 'tentativas.js').read_text(encoding='utf8'))
    ruins = g.evaluate('''async langs => {
      const BIBLIOTECA = "CREATE TABLE livros (id INTEGER, nome TEXT); CREATE TABLE emprestimos (livro_id INTEGER, leitor TEXT, dias INTEGER); INSERT INTO livros VALUES (1,'Iracema'); INSERT INTO emprestimos VALUES (1,'Lia',7);";
      const ruins = [], norma = t => t.split('\\n').map(l => l.trimEnd()).join('\\n').trim();
      for (const t of TRILHAS) {
        if (langs.length && !langs.includes(t.lang)) continue;
        desligarMotores(t.lang);
        for (const bruta of t.aulas) {
          const a = { testes: [], ...bruta };
          const diz = (o, r) => ruins.push(`${a.id} ${o}: ${JSON.stringify({ e: r.erro, t: r.testes, s: (r.saida || []).slice(0, 8) })}`);
          const modelo = linhasDoModelo(a), pede = modelo.filter(l => l.texto && !SO_FECHA.test(l.texto)), comuns = pede.filter(l => COMUNS[a.lang]?.[l.texto.trim()]).length;
          if (PASSOS[a.id].length !== pede.length - comuns || pede.some(l => !l.diz)) ruins.push(`${a.id}: ${pede.length - comuns} linhas e ${PASSOS[a.id].length} explicações`);
          if (a.tipo !== 'adivinhar') {
            const codigo = MODELOS[a.id], igual = semComentarios(a.resposta, t.lang).split('\\n').filter(l => l.trim()).length === codigo.split('\\n').filter(l => l.trim()).length;
            if (!igual) ruins.push(a.id + ': o modelo não tem as mesmas linhas da resposta');
            const copia = await corrigir(a, codigo); if (!copia.erro && copia.testes.every(Boolean)) ruins.push(a.id + ': copiar o modelo passa');
            if (!a.html) { const m = await rodarAula({ ...a, testes: [], banco: a.banco && a.banco + BIBLIOTECA }, codigo); if (m.erro) diz('modelo', m); }
            const sai = a.espera ?? RESULTADOS[a.id];
            if (t.lang !== 'html' && t.lang !== 'css' && !a.html) { const r = await rodarAula({ ...a, testes: [] }, a.resposta); if (norma(r.saida.join('\\n')) !== norma(sai)) diz('resultado mostrado', r); }
          }
          if (!a.dicas?.length || !a.porque?.length) ruins.push(a.id + ' sem ajuda');
          if (a.tipo !== 'adivinhar') {
            const r = await corrigir(a, a.resposta); if (r.erro || !r.testes.every(Boolean)) diz('resposta', r);
            const c = await corrigir(a, a.inicio); if (!c.erro && c.testes.every(Boolean)) diz('começo já passa', c);
            const { erradas = [], certas = [] } = TENTATIVAS[a.id] || {};
            if (PROVAS[a.id] && !erradas.length) ruins.push(a.id + ' tem segunda prova, mas nenhuma tentativa errada');
            const monta = x => typeof x === 'string' ? x : x.reduce((c, [de, por]) => { if (!c.includes(de)) ruins.push(a.id + ' não achei ' + de); return c.replace(de, () => por); }, a.resposta);
            for (const x of erradas) { const e = await corrigir(a, monta(x)); if (e.erro) diz('errada nem roda', e); else if (e.testes.every(Boolean)) ruins.push(a.id + ' aceitou errada: ' + monta(x)); }
            for (const x of certas) { const e = await corrigir(a, monta(x)); if (e.erro || !e.testes.every(Boolean)) { diz('recusou certa', e); ruins.push(JSON.stringify(e.prova || {})); } }
          } else if (!a.html && t.lang !== 'html' && t.lang !== 'css') {
            const r = await corrigir(a, a.codigo); if (r.erro || norma(r.saida.join('\\n')) !== norma(a.resposta)) diz('palpite', r);
            if (a.opcoes && !a.opcoes.includes(a.resposta)) ruins.push(a.id + ' opções');
          }
          if (a.exemplo.sai && !a.html) { const r = await rodarAula({ ...a, testes: [] }, a.exemplo.codigo); if (r.erro || norma(r.saida.join('\\n')) !== norma(a.exemplo.sai)) diz('exemplo', r); }
        }
      }
      return ruins;
    }''', langs)
    print(' '.join(langs) or 'todas', 'OK' if not ruins else '\n'.join(ruins))
    g.erros = [e for e in g.erros if 'praia.jpg' not in e]  # a imagem do modelo de html-3 não existe de propósito
    if g.erros: print('erros na tela:', g.erros[:5])
    sys.exit(bool(ruins or g.erros))
