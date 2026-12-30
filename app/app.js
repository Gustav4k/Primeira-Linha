// O que todas as telas usam: progresso, recados, caixas de pergunta e pedaços de tela que se repetem.
const app = document.getElementById('app'), rolagem = document.getElementById('rolagem');
const el = id => document.getElementById(id);
const TIPOS = { escrever: 'Escreva o código', adivinhar: 'Adivinhe o resultado', consertar: 'Conserte o erro' };
let largarTela = () => {}; // desliga o que a tela anterior deixou funcionando

/* ---------- Progresso ---------- */
const CHAVE = 'primeira-linha';
function lerProgresso(bruto = localStorage.getItem(CHAVE)) {
  try {
    const p = JSON.parse(bruto);
    if (p && p.aulas && typeof p.aulas === 'object' && !Array.isArray(p.aulas)) return { ultima: null, rascunhos: {}, ...p };
  } catch { /* sem progresso ou ilegível: começa do zero */ }
  return { aulas: {}, ultima: null, rascunhos: {} };
}
let progresso = lerProgresso();
const ficha = id => progresso.aulas[id] || {};
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(progresso)); } catch { recado('O progresso não pôde ser salvo. Veja se há espaço no disco.', true); }
}
function gravar(id, mudanca) { progresso.aulas[id] = { ...ficha(id), ...mudanca }; progresso.ultima = id; salvar(); }
const situacao = id => { const f = ficha(id); return f.sozinho ? 'sozinho' : f.vi ? 'vi' : 'nada'; };
const SITUACOES = { sozinho: 'fiz sem ver a resposta', vi: 'vi a resposta', nada: 'ainda não feita' };
const feitas = aulas => aulas.filter(a => situacao(a.id) !== 'nada').length;
// Continua na última aula mexida ou, se ela já foi resolvida, na próxima da mesma linguagem.
function aulaSeguinte(aulas = AULAS) {
  const i = aulas.findIndex(a => a.id === progresso.ultima);
  if (i < 0) return aulas.find(a => situacao(a.id) === 'nada') || aulas[0];
  return situacao(aulas[i].id) === 'nada' ? aulas[i] : aulas.slice(i).find(a => situacao(a.id) === 'nada') || aulas.find(a => situacao(a.id) === 'nada') || aulas[i];
}

/* ---------- Recados e perguntas ---------- */
function recado(t, ruim) {
  const p = document.createElement('p');
  p.className = ruim ? 'ruim' : '';
  p.textContent = t;
  el('recados').append(p);
  setTimeout(() => { p.classList.add('sai'); setTimeout(() => p.remove(), 350); }, 4200);
}
const caixa = el('caixa');
// Mostra uma pergunta e devolve o valor do botão escolhido (vazio se a pessoa fechar com Esc).
function perguntar(html, botoes) {
  if (caixa.open) caixa.close('');
  caixa.className = '';
  caixa.innerHTML = `<form method="dialog">${html}<div class="acoes">${botoes.map(([v, t], i) => `<button ${i ? "" : "autofocus "}class="${i ? 'discreto' : 'botao'}" value="${v}">${t}</button>`).join('')}</div></form>`;
  caixa.returnValue = '';
  caixa.showModal();
  return new Promise(ok => caixa.addEventListener('close', () => ok(caixa.returnValue), { once: true }));
}

/* ---------- Pedaços de tela ---------- */
// Onda: cada barra é uma aula. A situação aparece pela forma, não só pela cor.
const altura = i => Math.round(34 + 66 * Math.abs(Math.sin(i * 2.1 + 0.9)));
function onda(trilha, atual) {
  return trilha.aulas.map((a, i) => {
    const barra = `<span class="barra ${situacao(a.id)}" style="height:${altura(i)}%;--i:${i}"></span>`;
    if (!atual) return barra;
    return `<li><a href="#${a.id}" ${a.id === atual ? 'aria-current="page"' : ''} title="${escapar(a.titulo)}" aria-label="Aula ${a.numero}, ${escapar(a.titulo)}: ${SITUACOES[situacao(a.id)]}">${barra}</a></li>`;
  }).join('');
}

// Botõezinhos com as palavras de um código. Clicar abre a explicação.
function palavras(codigo, lang, titulo = 'Palavras deste código') {
  const lista = palavrasDe(codigo, lang);
  if (!lista.length) return '';
  return `<div class="palavras"><p class="rotulo">${titulo}</p><div class="fichas">${lista.map(p => `<button type="button" class="ficha" data-palavra="${escapar(p.palavra)}" data-de="${lang}" aria-expanded="false">${escapar(p.palavra)}</button>`).join('')}</div><div class="explica-palavra" role="status"></div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('.ficha[data-palavra]');
  if (!b) return;
  const grupo = b.closest('.palavras'), alvo = grupo.querySelector('.explica-palavra'), aberta = b.getAttribute('aria-expanded') === 'true';
  grupo.querySelectorAll('.ficha').forEach(f => f.setAttribute('aria-expanded', 'false'));
  alvo.innerHTML = '';
  if (aberta) return;
  const [diz, ex] = DICIONARIO[b.dataset.de][b.dataset.palavra];
  b.setAttribute('aria-expanded', 'true');
  alvo.innerHTML = `<div class="surge"><p>${texto(diz)}</p>${bloco(ex, b.dataset.de)}</div>`;
});

const CARREGA = '<span class="carrega" aria-hidden="true"><i></i><i></i><i></i></span>';
const tabela = t => `<div class="tabela" tabindex="0">${t.nome ? `<p class="rotulo">Tabela <code>${escapar(t.nome)}</code></p>` : ''}<table><thead><tr>${t.colunas.map(c => `<th>${escapar(c)}</th>`).join('')}</tr></thead><tbody>${t.linhas.slice(0, 200).map((l, i) => `<tr style="--i:${Math.min(i, 20)}">${l.map(v => `<td>${v === null ? '<em>vazio</em>' : escapar(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const FALANDO = lang => lang === 'python' ? 'Ligando o Python' : lang === 'java' ? 'Ligando o Java' : ['c', 'cpp'].includes(lang) ? 'Ligando o compilador' : 'Rodando';
const COMO_MOSTRA = { js: 'console.log', ts: 'console.log', python: 'print', java: 'System.out.println', c: 'printf', cpp: 'cout', csharp: 'Console.WriteLine', php: 'echo', go: 'fmt.Println', sql: 'SELECT' };
