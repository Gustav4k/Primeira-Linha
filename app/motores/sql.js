// SQL: SQLite de verdade. Cada execução começa com um banco novo, montado pelo script da aula.
importScripts('sql/sql-wasm.js');
const LIMITE = 200;
const pronto = initSqlJs({ locateFile: f => 'sql/' + f });
pronto.then(() => postMessage({ pronto: true }), e => postMessage({ falhou: String(e) }));
const celula = v => v === null ? 'NULL' : String(v);
onmessage = async ({ data: { codigo, limpo, banco, testes } }) => {
  const SQL = await pronto, db = new SQL.Database();
  postMessage({ etapa: 'rodando' });
  const tabelas = [];
  let feito = '';
  try {
    if (banco) db.run(banco);
    for (const passo of db.iterateStatements(codigo)) {
      const colunas = passo.getColumnNames(), linhas = [];
      while (passo.step()) if (colunas.length && linhas.length < LIMITE) linhas.push(passo.get());
      if (colunas.length) tabelas.push({ colunas, linhas });
      feito += passo.getSQL();
    }
  } catch (e) {
    const antes = codigo.slice(0, feito.length + (codigo.slice(feito.length).match(/^\s*/)[0].length));
    const perto = /near "(.+?)"/.exec(e.message), resto = codigo.slice(antes.length), salto = perto ? resto.toLowerCase().indexOf(perto[1].toLowerCase()) : 0;
    return postMessage({ fim: { tabelas, erro: { original: e.message, linha: codigo.slice(0, antes.length + Math.max(0, salto)).split('\n').length } } });
  }
  const saida = tabelas.flatMap(t => t.linhas.map(l => l.map(celula).join(' | ')));
  const consulta = q => { const r = db.exec(q); return r.length ? r[0].values : []; };
  const notas = (testes || []).map(t => { try { return !!new Function('saida', 'codigo', 'tabelas', 'consulta', 'return (' + t + ')')(saida, limpo, tabelas, consulta); } catch { return false; } });
  db.close();
  postMessage({ parte: saida.join('\n') });
  postMessage({ fim: { tabelas, erro: null, testes: notas } });
};
