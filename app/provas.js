// Segunda prova: quando tudo parece certo, o app troca os valores do código da pessoa e roda de novo.
// Assim, quem escreveu o resultado na mão, em vez de deixar o programa calcular, não passa.
// troca: [o que procurar, o que colocar]. sai: a saída exata, ou uma expressão que ela precisa conter.
// No SQL quem muda é a tabela, e a saída certa vem da própria resposta da aula.
const prova = (troca, sai, dica) => ({ troca: Array.isArray(troca[0]) ? troca : [troca], sai, dica });
const MAIS_DISCOS = "\nINSERT INTO discos VALUES (6,'Refavela','Gilberto Gil',1977,100),(7,'Tropicália','Vários',1968,95),(8,'Expresso 2222','Gilberto Gil',1972,150),(9,'Realce','Gilberto Gil',1979,60);";
const outraLoja = (banco, dica) => ({ banco, dica });

const PROVAS = {
  'js-1': [prova([[/\bartista\s*=\s*(["'`]).*?\1/, 'artista = "Elza"'], [/\bminutos\s*=\s*4\b/, 'minutos = 9']], /^(?=.*Elza)(?=.*9)/m, 'Na frase, use os nomes das variáveis, sem aspas, em vez de escrever os valores.')],
  'js-2': [prova([[/\bminutos\s*=\s*4\b/, 'minutos = 5'], [/\bvezes\s*=\s*3\b/, 'vezes = 7']], /\b35\b/, 'Mostre a conta `minutos * vezes`, e não o 12 pronto.')],
  'js-4': [prova([/\bano\s*=\s*1994\b/, 'ano = 2001'], /^Nação Zumbi lançou um disco em 2001$/m, 'Mostre a variável `ano`, sem escrever 1994 na frase.')],
  'js-5': [prova([[/\bfilme\s*=\s*(["'`])Bacurau\1/, 'filme = "Aquarius"'], [/\bduracao\s*=\s*131\b/, 'duracao = 146']], /^O filme Aquarius tem 146 minutos$/m, 'Encaixe as duas variáveis na frase que aparece.')],
  'js-10': [prova([/\bcidades\s*=\s*\[[^\]]*\]/, 'cidades = ["Cuiabá", "Manaus"]'], /^Cuiabá\n3(\n|$)/, 'Coloque Recife com `push` e mostre `cidades[0]` e `cidades.length`.')],
  'js-11': [prova([/\bduracoes\s*=\s*\[[^\]]*\]/, 'duracoes = [10, 2, 8]'], /^.*\b20\b.*$/, 'Comece `total` em 0 e deixe o laço somar cada item: `total = total + minutos`.')],
  'js-12': [prova([/\bfaltam\s*=\s*3\b/, 'faltam = 5'], '5\n4\n3\n2\n1\nJá!', 'Mostre `faltam` e diminua 1 a cada volta.')],
  'js-13': [
    prova([/\bminutos\s*:\s*6\b/, 'minutos: 2'], 'Faroeste Caboclo', 'Compare `musica.minutos` com 4 dentro do laço.'),
    prova([/\bminutos\s*:\s*3\b/, 'minutos: 4'], 'Construção\nFaroeste Caboclo', 'Uma música de exatamente 4 minutos não tem **mais de** 4. Use `>`, sem o igual.'),
  ],
  'py-1': [prova([[/\bcomida\s*=\s*(["']).*?\1/, 'comida = "jiló"'], [/\bnota\s*=\s*[\d.]+/, 'nota = 3']], /^(?=.*jiló)(?=.*3)/m, 'No `print`, use os nomes `comida` e `nota`, sem aspas.')],
  'py-4': [prova([/\bdias\s*=\s*12\b/, 'dias = 30'], /^Faltam 30 dias para a viagem$/m, 'Use a variável `dias` na frase, sem escrever o 12.')],
  'py-6': [prova([/\bnumero\s*=\s*7\b/, 'numero = 3'], Array.from({ length: 10 }, (_, i) => `3 x ${i + 1} = ${3 * (i + 1)}`).join('\n'), 'Deixe o laço fazer as contas com a variável `numero`.')],
  'py-9': [prova([/\bvotos\s*=\s*\[[^\]]*\]/, 'votos = ["rosa", "preto", "rosa"]'], /^(?=[\s\S]*rosa\D*2)(?=[\s\S]*preto\D*1)(?![\s\S]*azul)/, 'Comece com `contagem` vazia e conte dentro do laço, sem escrever os números.')],
  'ts-1': [prova([[/(["'`])Xadrez\1/, '"Dominó"'], [/(\bjogadores\s*:\s*number\s*=\s*)2\b/, '$1 4']], 'Dominó: 4 jogadores', 'Monte a frase com `jogo` e `jogadores`.')],
  'ts-2': [prova([/(\bvidas\s*:\s*number\s*=[^\d\n]*)3\b/, '$1 8'], 'Vidas: 9', 'Comece em 3, some 1 e mostre `vidas`.')],
  'ts-3': [prova([/(["'`])Bia\1/, '"Téo"'], 'Oi, Téo', 'Dentro da função, use `nome`.')],
  'ts-4': [prova([[/(["'`])Samambaia\1/, '"Cacto"'], [/(\bregasPorSemana\s*:\s*)3\b/, '$1 1']], 'Cacto: 1 regas', 'Mostre `minha.nome` e `minha.regasPorSemana`.')],
  'ts-5': [prova([/(\bprecos\s*:[^=]+=\s*)\[[^\]]*\]/, '$1[1, 2, 5, 9]'], 'Total: 17', 'Comece `total` em 0 e some cada preço dentro do laço.')],
  'ts-7': [prova([/(\bgols\s*:\s*)2\b/, '$1 6'], 'Gols do time: 9', 'A função precisa somar os `gols` de cada jogador da lista.')],
  'c-2': [prova([[/\blitros\s*=\s*5\b/, 'litros = 8'], [/\bpreco\s*=\s*6\.20?\b/, 'preco = 3.5']], '8 litros a 3.50', 'O texto que aparece precisa vir das duas variáveis.')],
  'c-3': [prova([/\bn\s*=\s*40\b/, 'n = 9'], '9\n4\n2', 'Mostre `n` e divida por 2 dentro do laço.')],
  'c-4': [prova([/\btemp\s*\[\s*\d*\s*\]\s*=\s*\{[^}]*\}/, 'temp[4] = {12, 8, 20, 35}'], 'Maior: 35', 'Compare todos os valores do vetor, do primeiro ao último, e mostre `maior`.')],
  'c-7': [prova([/\bv\s*\[\s*\d*\s*\]\s*=\s*\{[^}]*\}/, 'v[5] = {2, 4, 6, 8, 0}'], '0 8 6 4 2', 'Troque os valores de lugar, em vez de escrever os números na ordem nova.')],
  'cpp-1': [prova([/\bvidas\s*(=\s*|\{\s*)5\b/, 'vidas $1 3'], 'Voce tem 3 vidas', 'Mostre `vidas`, sem escrever o 5 na frase.')],
  'cpp-2': [prova([[/"Zeca"/, '"Rita"'], [/"Lima"/, '"Reis"']], 'Rita Reis', 'Mostre `completo`.')],
  'cpp-3': [prova([/push_back\s*\(\s*30\s*\)/, 'push_back(35)'], 'Total: 65', 'Comece o total em 0 e some cada item dentro do laço.')],
  'cpp-4': [prova([/\benergia\s*=\s*40\b/, 'energia = 10'], 'Energia: 35', 'A função `curar` precisa somar 25 à energia original.')],
  'cpp-5': [prova([/\b\w+\.abrir\s*\(\s*\)\s*;/, ''], 'Aberta: 0', 'Tirei a chamada de `abrir()`, e a porta deveria ficar fechada. Quem muda `aberta` é o método `abrir`, e quem aparece na tela é `aberta`.')],
  'cpp-7': [prova([/\bplacar\s*(=\s*)?\{[^}]*\}/, 'placar = {5, 50, 12, 99, 31}'], '1. 99\n2. 50\n3. 31', 'Organize a lista e mostre `placar[i]`, sem escrever os pontos.')],
  'cs-2': [prova([[/"Iara"/, '"Davi"'], [/\bnivel\s*=\s*7\b/, 'nivel = 9']], 'Davi chegou ao nível 9', 'Monte a frase com `heroi` e `nivel`.')],
  'cs-3': [
    prova([/\bvida\s*=\s*15\b/, 'vida = 0'], 'Fim de jogo', 'O primeiro caminho é para a vida igual a 0.'),
    prova([/\bvida\s*=\s*15\b/, 'vida = 20'], 'Tudo certo', 'Com 20, a vida já não é "menor que 20".'),
  ],
  'cs-4': [prova([/((?:\bAdd\s*\(|[{[,])\s*)25(?=\s*[)}\],])/, '$1 45'], 'Moedas: 60', 'Comece o total em 0 e some cada moeda da lista.')],
  'cs-5': [prova([/\bDano\s*\(\s*10\s*,\s*4\s*\)/, 'Dano(20, 5)'], '15\n0', 'O método precisa calcular `forca - armadura`.')],
  'cs-7': [prova([/(\bVida\b[^\n\d]*=\s*)50\b/, '$1 90'], 'Venceu em 5 golpes', 'Conte um golpe a cada volta do laço e mostre a contagem.')],
  'go-1': [prova([/(["`])arara\1/, '"garça"'], 'Vi uma garça', 'Mostre a variável `ave`.')],
  'go-2': [prova([/(\bpago\b[^\n\d]*=\s*)20\b/, '$1 50'], 'Troco: 38', 'Mostre `troco`, que já guarda a conta.')],
  'go-4': [prova([/\barea\(\s*4\s*,\s*6\s*\)/, 'area(5, 9)'], '45', 'A função precisa devolver `largura * altura`.')],
  'go-5': [prova([/\[\]int\s*\{[^}]*\}/, '[]int{1, 2, 3, 10}'], 'Soma: 16', 'Comece a soma em 0 e aumente dentro do laço.')],
  'go-6': [prova([/"Fusca"/, '"Kombi"'], 'Kombi tem 2 portas', 'Leia o texto do campo `Modelo`.')],
  'go-7': [prova([/\bquadrado\(\s*3\s*,/, 'quadrado(5,'], 'Soma: 41', 'Some os dois valores que saíram do canal.')],
  'java-2': [prova([[/"Gil"/, '"Rita"'], [/\bshows\s*=\s*3\b/, 'shows = 7']], 'Rita fez 7 shows', 'Monte a frase com `cantor` e `shows`.')],
  'java-5': [prova([/\bmaior\(\s*8\s*,\s*5\s*\)/, 'maior(2, 7)'], '7', 'O método precisa comparar os dois valores e devolver o maior, esteja ele onde estiver.')],
  'java-6': [prova([/(\.depositar\(\s*)50\b/, '$1 10'], 'Saldo: 40', 'O saldo precisa vir da soma feita em `depositar`.')],
  'java-7': [prova([/("Corda"\s*,\s*)3\b/, '$1 5'], 'Corda (5 kg)\nLanterna (1 kg)\nPeso total: 6 kg', 'Some `i.peso` dentro do laço.')],
  'php-1': [prova([/(\$bebida\s*=\s*)(["'])mate\2/, '$1"café"'], 'Hoje eu quero café', 'Mostre `$bebida` na frase.')],
  'php-2': [prova([/(\$dias\s*=\s*)9\b/, '$1 4'], 'Faltam 4 dias', 'Mostre o valor de `$dias`, sem escrever o 9.')],
  'php-3': [prova([/(\$estoque\s*=\s*)0\b/, '$1 5'], 'Disponível', 'Confira a condição: `$estoque > 0`.')],
  'php-4': [prova([/(\$dias\s*=\s*)(\[[^\]]*\]|array\s*\([^)]*\))/, '$1["terça", "quinta"]'], 'Aula na terça\nAula na quinta', 'Dentro do laço, mostre a variável de cada volta.')],
  'php-5': [prova([[/(["'])Cidade Invisível\1/, '"Bacurau"'], [/(=>\s*["']?)2021\b/, '$1' + '2019']], 'Bacurau (2019)', 'Leia os dois valores de `$filme`.')],
  'php-7': [prova([/(\$menu\s*=\s*)(\[[^\]]*\]|array\s*\([^)]*\))/, '$1["Loja", "Ajuda"]'], '<ul><li>Loja</li><li>Ajuda</li></ul>', 'Crie cada `<li>` dentro do laço, com o item da vez.')],
  'sql-1': [outraLoja(LOJA + MAIS_DISCOS, 'Peça só `titulo` e `preco`, sem filtro.')],
  'sql-2': [outraLoja(LOJA + MAIS_DISCOS, 'Filtre pelo preço: menos de 100. Um disco de exatamente 100 fica de fora.')],
  'sql-3': [outraLoja(LOJA + MAIS_DISCOS, 'Organize pelo `preco`, do maior para o menor, e pegue os 2 primeiros.')],
  'sql-4': [outraLoja(LOJA + MAIS_DISCOS, 'Termine com um `SELECT` que mostra `titulo` e `preco` de todos os discos.')],
  'sql-5': [outraLoja(LOJA + MAIS_DISCOS, 'Mostre só o `artista` e a contagem dos discos dele.')],
  'sql-6': [outraLoja(VENDAS + "\nINSERT INTO vendas VALUES (5,3,'Rui',2),(6,4,'Téo',1);", 'Junte as tabelas por `vendas.disco_id = discos.id`, sem filtro.')],
  'sql-7': [outraLoja(VENDAS + "\nINSERT INTO vendas VALUES (5,3,'Rui',9);", 'Some `quantidade` por disco e organize do maior para o menor.')],
};

const juntaSaida = linhas => linhas.map(l => l.trimEnd()).join('\n').trim();

// Devolve null se o código passou, ou { pedido, falta, quer, saiu } para mostrar o que aconteceu.
async function segundaProva(aula, codigo, { troca, sai, dica, banco }) {
  const pedido = 'Continuar certo com outros valores';
  if (banco) {
    // Vale a última tabela mostrada. As linhas só precisam estar em ordem se a aula pede ordem.
    const linhas = async c => {
      const r = await rodarAula({ ...aula, banco, testes: [] }, c);
      const l = (r.tabelas?.at(-1)?.linhas || []).map(x => x.map(String).sort().join(' | '));
      return /order\s+by/i.test(aula.resposta) ? l : l.sort();
    };
    const quer = await linhas(aula.resposta), saiu = await linhas(codigo);
    return quer.join('\n') === saiu.join('\n') ? null : { pedido, falta: `Rodei o seu código em uma tabela com outras linhas e o resultado não acompanhou. ${dica}` };
  }
  let novo = semComentarios(codigo, aula.lang);
  const mudou = [];
  for (const [de, por] of troca) {
    const achou = de.exec(novo);
    if (!achou) return { pedido, falta: `Tentei trocar os valores para testar de novo, mas não achei onde eles são criados. Deixe os valores pedidos na tarefa como estavam. ${dica}` };
    const depois = novo.replace(de, por), trecho = depois.slice(achou.index, achou.index + achou[0].length + depois.length - novo.length);
    novo = depois;
    const limpa = t => t.replace(/\s+/g, ' ').replace(/`/g, '"').trim();
    mudou.push(trecho ? `\`${limpa(achou[0])}\` por \`${limpa(trecho)}\`` : '');
  }
  const r = await rodarAula({ ...aula, testes: [] }, novo), saiu = juntaSaida(r.saida);
  if (!r.erro && (typeof sai === 'string' ? saiu === sai : sai.test(saiu))) return null;
  const feito = mudou.filter(Boolean).join(' e ');
  return { pedido, falta: `${feito ? `Troquei ${feito}, rodei de novo e o resultado não acompanhou. ` : ''}${dica}`, quer: typeof sai === 'string' ? sai : undefined, saiu: r.saida };
}
