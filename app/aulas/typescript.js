// `espera` é a saída exata que o exercício pede: vira um teste e aparece na comparação "o que era para sair".
var R = String.raw;
TRILHAS.push({
  lang: 'ts', nome: 'TypeScript', nivel: 'Depois do JavaScript',
  resumo: 'O JavaScript com etiquetas: ele avisa do erro antes de o programa rodar.',
  aulas: [
    {
      id: 'ts-1', tipo: 'escrever', titulo: 'Etiquetas nos valores',
      explica: [
        'TypeScript é o JavaScript com uma coisa a mais: você pode dizer o **tipo** de cada variável. É como colar uma etiqueta na caixa dizendo o que ela aceita.',
        'A etiqueta vem depois do nome, com dois-pontos: `let pontos: number = 0`. Os tipos mais usados são `number` (número), `string` (texto) e `boolean` (verdadeiro ou falso).',
        'Se alguém tentar guardar um texto em `pontos`, o TypeScript avisa antes de o programa rodar.',
      ],
      exemplo: { codigo: R`let cidade: string = "Recife";
let graus: number = 31;
console.log(cidade + " está com " + graus + " graus");`, sai: 'Recife está com 31 graus' },
      tarefa: 'Crie `jogo` com a etiqueta de texto e o valor `"Xadrez"`, e `jogadores` com a etiqueta de número e o valor `2`. Depois mostre `Xadrez: 2 jogadores`.',
      inicio: '// crie as duas variáveis com etiqueta\n',
      resposta: R`let jogo: string = "Xadrez";
let jogadores: number = 2;
console.log(jogo + ": " + jogadores + " jogadores");`,
      porque: ['O tipo fica entre o nome e o sinal de `=`. Na hora de rodar, as etiquetas somem e sobra JavaScript comum.', 'O ganho aparece nos programas grandes: o erro aparece na sua tela, e não na de quem usa.'],
      dicas: ['O formato é `let nome: tipo = valor;`.', 'Texto é `string`, tudo minúsculo.', 'Junte com `+`: `jogo + ": " + jogadores + " jogadores"`.'],
      espera: 'Xadrez: 2 jogadores',
      testes: [
        [R`/jogo\s*:\s*string/.test(codigo)`, 'Etiqueta de texto em jogo', 'Escreva `: string` logo depois de `jogo`.'],
        [R`/jogadores\s*:\s*number/.test(codigo)`, 'Etiqueta de número em jogadores', 'Escreva `: number` logo depois de `jogadores`.'],
      ],
    },
    {
      id: 'ts-2', tipo: 'consertar', titulo: 'O erro que aparece antes',
      explica: [
        'Este programa tem um erro que o JavaScript só mostraria tarde demais: ele grudaria texto com número e daria uma conta errada, sem avisar.',
        'O TypeScript para na hora e diz a linha. Rode primeiro, leia o aviso e só então conserte.',
      ],
      exemplo: { codigo: R`let total: number = 10;
total = total + 5;
console.log(total);`, sai: '15' },
      tarefa: 'Conserte o valor de `vidas` para o programa mostrar `Vidas: 4`.',
      inicio: R`let vidas: number = "3";
vidas = vidas + 1;
console.log("Vidas: " + vidas);`,
      resposta: R`let vidas: number = 3; // sem aspas: é um número
vidas = vidas + 1;
console.log("Vidas: " + vidas);`,
      porque: ['Entre aspas, `"3"` é um texto, e a etiqueta `number` não aceita texto.', 'Em JavaScript puro, `"3" + 1` daria `"31"`. O TypeScript impediu esse resultado estranho.'],
      dicas: ['Leia o aviso: qual tipo cabe e qual veio?', 'As aspas transformam o 3 em texto.', 'Deixe `let vidas: number = 3;`.'],
      espera: 'Vidas: 4',
      testes: [[R`/vidas\s*:\s*number/.test(codigo)`, 'Manter a etiqueta number', 'O conserto é no valor. Deixe a etiqueta `number` como estava.']],
    },
    {
      id: 'ts-3', tipo: 'escrever', titulo: 'Funções com contrato',
      explica: [
        'Uma função também ganha etiquetas: uma para cada valor que entra e uma para o que sai.',
        'Em `function dobro(n: number): number`, o primeiro `number` é o que entra. O segundo, depois dos parênteses, é o que a função promete devolver.',
      ],
      exemplo: { codigo: R`function dobro(n: number): number {
  return n * 2;
}
console.log(dobro(21));`, sai: '42' },
      tarefa: 'Escreva a função `saudar`, que recebe `nome` (texto) e devolve um texto: `Oi, ` seguido do nome. Mostre o resultado para `"Bia"`.',
      inicio: '// function saudar...\n',
      resposta: R`function saudar(nome: string): string {
  return "Oi, " + nome;
}
console.log(saudar("Bia"));`,
      porque: ['A etiqueta funciona como um contrato: quem chama sabe o que mandar e o que vai receber.', 'Se você escrever `saudar(5)`, o aviso aparece na linha da chamada, que é onde está o engano.'],
      dicas: ['Comece com `function saudar(nome: string): string {`.', 'Dentro, use `return`, e não `console.log`.', 'Fora da função: `console.log(saudar("Bia"));`.'],
      espera: 'Oi, Bia',
      testes: [
        [R`/function\s+saudar\s*\(\s*nome\s*:\s*string\s*\)\s*:\s*string/.test(codigo)`, 'Etiquetas na entrada e na saída', 'O começo é `function saudar(nome: string): string`.'],
        [R`/return/.test(codigo)`, 'Devolver com return', 'A função precisa de um `return`.'],
      ],
    },
    {
      id: 'ts-4', tipo: 'escrever', titulo: 'Desenhando um formato',
      explica: [
        'Quando um objeto tem várias partes, dá para desenhar o formato dele com `type`. Depois, esse nome vira uma etiqueta como as outras.',
        'Se faltar uma parte, ou se você escrever o nome de um campo errado, o TypeScript avisa.',
      ],
      exemplo: { codigo: R`type Filme = { titulo: string; minutos: number };
const f: Filme = { titulo: "Bacurau", minutos: 131 };
console.log(f.titulo + " dura " + f.minutos + " minutos");`, sai: 'Bacurau dura 131 minutos' },
      tarefa: 'Desenhe o tipo `Planta` com `nome` (texto) e `regasPorSemana` (número). Crie uma `Planta` chamada `minha` com `"Samambaia"` e `3`, e mostre `Samambaia: 3 regas`.',
      inicio: '// type Planta = { ... };\n',
      resposta: R`type Planta = { nome: string; regasPorSemana: number };
const minha: Planta = { nome: "Samambaia", regasPorSemana: 3 };
console.log(minha.nome + ": " + minha.regasPorSemana + " regas");`,
      porque: ['No `type`, cada campo tem nome e tipo. No objeto, cada campo tem nome e valor.', 'O editor de código usa esse desenho para completar nomes enquanto você digita.'],
      dicas: ['Primeiro o desenho: `type Planta = { nome: string; regasPorSemana: number };`.', 'Depois o objeto: `const minha: Planta = { ... };`.', 'Para ler um campo, use o ponto: `minha.nome`.'],
      espera: 'Samambaia: 3 regas',
      testes: [
        [R`/(type\s+Planta\s*=|interface\s+Planta)/.test(codigo)`, 'Desenhar o tipo Planta', 'Falta o `type Planta = { ... }`.'],
        [R`/minha\s*:\s*Planta/.test(codigo)`, 'Usar Planta como etiqueta', 'Escreva `const minha: Planta = ...`.'],
      ],
    },
    {
      id: 'ts-5', tipo: 'escrever', titulo: 'Listas de um tipo só',
      explica: [
        'Para dizer que uma lista só guarda números, escreva `number[]`. Para textos, `string[]`.',
        'Aqui o `for...of` do JavaScript continua igual: ele entrega um item de cada vez.',
      ],
      exemplo: { codigo: R`const notas: number[] = [7, 9, 8];
let soma: number = 0;
for (const n of notas) soma = soma + n;
console.log(soma);`, sai: '24' },
      tarefa: 'Crie `precos`, uma lista de números com `4`, `6` e `10`. Some todos em `total` e mostre `Total: 20`.',
      inicio: '',
      resposta: R`const precos: number[] = [4, 6, 10];
let total: number = 0;
for (const p of precos) {
  total = total + p;
}
console.log("Total: " + total);`,
      porque: ['`total` começa em zero fora do laço. Se fosse criado dentro, voltaria a zero em cada volta.', 'Com `number[]`, um `"6"` entre aspas na lista nem chega a rodar.'],
      dicas: ['A etiqueta é `number[]`.', 'Crie `let total: number = 0;` antes do laço.', 'Dentro do laço: `total = total + p;`.'],
      espera: 'Total: 20',
      testes: [
        [R`/precos\s*:\s*(number\s*\[\]|Array<number>)/.test(codigo)`, 'Etiqueta de lista de números', 'Escreva `precos: number[]`.'],
        [R`/for\s*\(|reduce|forEach/.test(codigo)`, 'Somar com um laço', 'Use um `for` para passar por todos os preços.'],
      ],
    },
    {
      id: 'ts-6', tipo: 'adivinhar', titulo: 'Só estas opções',
      explica: [
        'Um tipo pode ser uma lista fechada de valores. A barra `|` significa "ou".',
        'Com `type Farol = "verde" | "amarelo" | "vermelho"`, escrever `"azul"` vira erro na hora.',
      ],
      exemplo: { codigo: R`type Tamanho = "P" | "M" | "G";
const camisa: Tamanho = "M";
console.log(camisa);`, sai: 'M' },
      tarefa: 'O que aparece na tela?',
      codigo: R`type Farol = "verde" | "vermelho";
function agir(f: Farol): string {
  if (f === "verde") return "siga";
  return "pare";
}
console.log(agir("vermelho"));`,
      resposta: 'pare', opcoes: ['siga', 'pare', 'vermelho', 'Dá erro'],
      erros: { siga: 'Isso sairia com `"verde"`. Olhe o valor entre os parênteses na última linha.', vermelho: 'Esse é o valor que entra. A função devolve outra coisa.', 'Dá erro': '`"vermelho"` está na lista de opções do `Farol`, então pode.' },
      porque: ['`"vermelho"` não é igual a `"verde"`, então o `if` é pulado e a função chega ao segundo `return`.', 'Como só existem duas opções, não é preciso conferir a segunda.'],
      dicas: ['Qual valor a função recebeu?', 'O `if` é verdadeiro para esse valor?', 'Se o `if` não vale, sobra a última linha da função.'],
      testes: [],
    },
    {
      id: 'ts-7', tipo: 'escrever', titulo: 'Desafio: placar do time', prova: true,
      explica: ['Hora de juntar tudo: um formato, uma lista desse formato e uma função com etiquetas.', 'Uma lista de objetos usa o mesmo sinal: `Jogador[]` é uma lista de jogadores.'],
      exemplo: { codigo: R`type Livro = { titulo: string; paginas: number };
const estante: Livro[] = [{ titulo: "Torto Arado", paginas: 264 }];
for (const l of estante) console.log(l.titulo, l.paginas);`, sai: 'Torto Arado 264' },
      tarefa: 'Crie o tipo `Jogador` com `nome` e `gols`. Escreva a função `somarGols`, que recebe uma lista `Jogador[]` e devolve o total. Use com Ana (2 gols) e Rui (3 gols) e mostre `Gols do time: 5`.',
      inicio: '',
      resposta: R`type Jogador = { nome: string; gols: number };

function somarGols(time: Jogador[]): number {
  let total = 0;
  for (const j of time) total = total + j.gols;
  return total;
}

const time: Jogador[] = [
  { nome: "Ana", gols: 2 },
  { nome: "Rui", gols: 3 },
];
console.log("Gols do time: " + somarGols(time));`,
      porque: ['`let total = 0` não tem etiqueta, e tudo bem: o TypeScript percebe sozinho que é um número.', 'Você escreveu um programa que explica os próprios dados. É por isso que times grandes gostam de TypeScript.'],
      dicas: ['Comece pelo desenho: `type Jogador = { nome: string; gols: number };`.', 'A função começa com `function somarGols(time: Jogador[]): number {`.', 'Dentro do laço, some `j.gols`.'],
      espera: 'Gols do time: 5',
      testes: [
        [R`/(type|interface)\s+Jogador/.test(codigo)`, 'Criar o tipo Jogador', 'Falta o `type Jogador`.'],
        [R`/function\s+somarGols\s*\([^)]*(Jogador\[\]|Array<Jogador>)[^)]*\)\s*:\s*number/.test(codigo)`, 'Função somarGols com etiquetas', 'Ela recebe `Jogador[]` e devolve `number`.'],
      ],
    },
  ],
});
