// Ajustes do app: tudo vale na hora e fica salvo. ---------------------------------------------------
const PADRAO = {
  tema: 'cartaz', destaque: '#ffc21a', titulo: 'dela', leitura: 'atkinson', codigo: 'jetbrains', letra: 16, zoom: 100, cantos: 'suave',
  movimento: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'leve' : 'tudo', ritmo: 1, fundo: 'codigo', confete: true, faisca: true, passagem: 'cursor', volume: 35,
  recuo: 0, fechar: true, modelo: true, legendas: true, velocidade: 1, abrir: 'inicio', autoProcurar: true,
};
const CHAVE_AJUSTES = 'primeira-linha-ajustes';
let ajustes = { ...PADRAO };
try { ajustes = { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE_AJUSTES)) }; } catch { /* ilegível: usa o padrão */ }
const comMovimento = () => ajustes.movimento !== 'nada';
const comFesta = () => ajustes.movimento === 'tudo';

const TEMAS = {
  cartaz: ['Cartaz', '#ffffff', '#17151f', '#f1eef8'], tinta: ['Tinta', '#17151f', '#f6f3ff', '#242030'], uva: ['Uva', '#25123f', '#f8f0ff', '#371d5b'],
  mata: ['Mata', '#0c3b30', '#effff5', '#145343'], ceu: ['Céu', '#d9ecff', '#10233f', '#ffffff'], chiclete: ['Chiclete', '#ffd9ec', '#3b0f28', '#ffffff'], limpo: ['Contraste', '#000000', '#ffffff', '#000000'],
};
const TITULOS = { dela: ['Cartaz', '"Cartaz", "Arial Black", sans-serif', 1], shrikhand: ['Letreiro', '"Shrikhand", serif', 1.06], unbounded: ['Neon', '"Unbounded", sans-serif', .86], grandstander: ['Gibi', '"Grandstander", sans-serif', 1.12], pixel: ['Pixel', '"Geist Pixel", monospace', 1.08] };
const LEITURAS = { atkinson: ['Clara', '"Leitura", Verdana, sans-serif'], fredoka: ['Redonda', '"Fredoka", sans-serif'], sistema: ['Do Windows', '"Segoe UI", system-ui, sans-serif'] };
const CODIGOS = { jetbrains: ['Padrão', '"Codigo", Consolas, monospace'], recursive: ['À mão', '"Recursive", Consolas, monospace'], consolas: ['Consolas', 'Consolas, monospace'] };
const DESTAQUES = ['#ffc21a', '#ff7a59', '#ff9ed2', '#a68bff', '#62c6ff', '#5fd8a4', '#b9ee4b'];

function aplicarAjustes() {
  const r = document.documentElement, [, fundo, texto, cartao] = TEMAS[ajustes.tema] || TEMAS.cartaz;
  const poe = (k, v) => r.style.setProperty(k, v);
  const escuro = !['cartaz', 'ceu', 'chiclete'].includes(ajustes.tema);
  poe('--fundo', fundo); poe('--texto', texto); poe('--cartao', cartao);
  poe('--linha', ajustes.tema === 'limpo' ? '#fff' : escuro ? '#ffffff38' : texto);
  poe('--destaque', ajustes.destaque);
  r.dataset.tema = escuro ? 'escuro' : 'claro';
  const t = TITULOS[ajustes.titulo] || TITULOS.dela;
  poe('--cartaz', t[1]); poe('--escala-titulo', t[2]);
  poe('--leitura', (LEITURAS[ajustes.leitura] || LEITURAS.atkinson)[1]);
  poe('--mono', (CODIGOS[ajustes.codigo] || CODIGOS.jetbrains)[1]);
  poe('--letra-codigo', ajustes.letra + 'px');
  poe('--raio', { reto: '0px', suave: '6px', redondo: '18px' }[ajustes.cantos]);
  poe('--ritmo', 1 / ajustes.ritmo);
  r.dataset.movimento = ajustes.movimento;
  r.dataset.fundo = ajustes.fundo;
  window.ponte?.zoom(ajustes.zoom / 100);
  if (typeof ligarEditor === 'function') document.querySelectorAll('.editor textarea').forEach(a => a.dispatchEvent(new Event('redesenhar')));
}
function mudarAjuste(chave, valor) {
  ajustes[chave] = valor;
  try { localStorage.setItem(CHAVE_AJUSTES, JSON.stringify(ajustes)); } catch { /* vale só até fechar */ }
  aplicarAjustes();
}
aplicarAjustes();
