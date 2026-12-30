// Cara de cada linguagem e o dicionário: ele alimenta a página Dicionário, a cola de cada trilha e a explicação das palavras no código.
const ORDEM = ['js', 'python', 'html', 'css', 'ts', 'sql', 'java', 'c', 'cpp', 'csharp', 'php', 'go'];
TRILHAS.sort((a, b) => ORDEM.indexOf(a.lang) - ORDEM.indexOf(b.lang));
const NIVEIS = { js: 'Comece por aqui', python: 'Dá para começar por aqui', html: 'Dá para começar por aqui', css: 'Depois do HTML' };
const CARA = {
  js: { cor: '#ffc21a', sinal: '{ }', uso: 'Botões, jogos no navegador, aplicativos e servidores', ano: 1995 },
  ts: { cor: '#62c6ff', sinal: ': T', uso: 'Sites e aplicativos grandes, feitos por muita gente', ano: 2012 },
  html: { cor: '#ff7a59', sinal: '< >', uso: 'A estrutura de toda página da internet', ano: 1993 },
  css: { cor: '#7fa0ff', sinal: '#', uso: 'Cores, tamanhos, posições e animações das páginas', ano: 1996 },
  python: { cor: '#5fd8a4', sinal: 'def', uso: 'Dados, ciência, inteligência artificial e automação', ano: 1991 },
  sql: { cor: '#ff9ed2', sinal: '*', uso: 'Guardar e encontrar dados em quase todo aplicativo', ano: 1974 },
  java: { cor: '#ffa14a', sinal: 'new', uso: 'Bancos, Android e o Minecraft original', ano: 1995 },
  c: { cor: '#c9d3dc', sinal: '*p', uso: 'Sistemas operacionais, placas e aparelhos', ano: 1972 },
  cpp: { cor: '#a68bff', sinal: '++', uso: 'Jogos grandes, navegadores e programas pesados', ano: 1985 },
  csharp: { cor: '#b9ee4b', sinal: 'C#', uso: 'Jogos na Unity e programas do Windows', ano: 2000 },
  php: { cor: '#e0a3ff', sinal: '$', uso: 'O lado do servidor em lojas, blogs e no WordPress', ano: 1995 },
  go: { cor: '#35d6e6', sinal: ':=', uso: 'Servidores que atendem muita gente ao mesmo tempo', ano: 2009 },
};

const DICIONARIO = {
  js: {
    'console.log': ['Mostra algo na tela.', 'console.log("oi")'], let: ['Cria uma variável que pode mudar de valor.', 'let pontos = 0'], const: ['Cria um nome que não troca de valor.', 'const pi = 3.14'],
    if: ['Roda o trecho entre chaves só se a condição for verdadeira.', 'if (idade >= 18) { }'], else: ['O outro caminho, quando o `if` é falso.', 'else { }'], for: ['Repete um trecho.', 'for (const x of lista) { }'],
    while: ['Repete enquanto a condição for verdadeira.', 'while (vida > 0) { }'], function: ['Cria uma função, um trecho com nome que você chama quando quiser.', 'function dobro(n) { return n * 2 }'], return: ['Termina a função e devolve um valor.', 'return total'],
    '===': ['Compara se dois valores são iguais.', 'nome === "Lia"'], querySelector: ['Encontra um elemento da página.', 'document.querySelector("#botao")'], addEventListener: ['Espera algo acontecer, como um clique.', 'botao.addEventListener("click", fn)'], push: ['Coloca um item no fim da lista.', 'lista.push("uva")'], length: ['O tamanho da lista ou do texto.', 'lista.length'],
  },
  ts: {
    number: ['Etiqueta para números.', 'let n: number = 3'], string: ['Etiqueta para textos.', 'let s: string = "oi"'], boolean: ['Etiqueta para verdadeiro ou falso.', 'let ok: boolean = true'], type: ['Desenha um formato e dá um nome a ele.', 'type Ponto = { x: number; y: number }'],
    interface: ['Outro jeito de desenhar o formato de um objeto.', 'interface Ponto { x: number }'], const: ['Cria um nome que não troca de valor.', 'const x: number = 1'], function: ['Cria uma função. As etiquetas dizem o que entra e o que sai.', 'function f(a: number): string { }'], return: ['Devolve o valor prometido.', 'return a * 2'], for: ['Repete um trecho.', 'for (const n of lista) { }'], 'console.log': ['Mostra algo na tela.', 'console.log(n)'],
  },
  html: {
    h1: ['O título principal da página.', '<h1>Minha banda</h1>'], p: ['Um parágrafo.', '<p>Texto aqui.</p>'], a: ['Um link. O endereço vai em `href`.', '<a href="https://...">Abrir</a>'], img: ['Uma imagem. `alt` descreve para quem não vê.', '<img src="capa.svg" alt="Capa">'],
    ul: ['Uma lista sem ordem.', '<ul><li>item</li></ul>'], ol: ['Uma lista numerada.', '<ol><li>primeiro</li></ol>'], li: ['Um item da lista.', '<li>uva</li>'], button: ['Um botão.', '<button>Tocar</button>'], input: ['Um campo para a pessoa preencher.', '<input type="text">'], label: ['O nome de um campo. O `for` aponta para o `id` dele.', '<label for="nome">Nome</label>'], class: ['Um apelido que o CSS usa. Pode se repetir.', '<p class="aviso">'], id: ['Um nome único na página.', '<p id="total">'],
  },
  css: {
    color: ['A cor do texto.', 'color: tomato;'], background: ['O fundo do elemento.', 'background: #222;'], 'font-size': ['O tamanho da letra.', 'font-size: 24px;'], padding: ['Espaço por dentro, entre o conteúdo e a borda.', 'padding: 16px;'], margin: ['Espaço por fora, entre um elemento e outro.', 'margin: 16px;'],
    border: ['A borda: grossura, estilo e cor.', 'border: 2px solid black;'], display: ['Como o elemento se organiza.', 'display: flex;'], gap: ['O espaço entre os itens de um flex ou grid.', 'gap: 12px;'], '@media': ['Regras que só valem em certas telas.', '@media (max-width: 600px) { }'], ':hover': ['Vale enquanto o mouse está em cima.', 'button:hover { }'],
  },
  python: {
    print: ['Mostra algo na tela.', 'print("oi")'], if: ['Roda o bloco com recuo só se a condição for verdadeira.', 'if idade >= 18:'], elif: ['Outra condição, testada se a anterior falhar.', 'elif idade >= 12:'], else: ['O caminho que sobra.', 'else:'], for: ['Passa por cada item.', 'for nome in lista:'], while: ['Repete enquanto a condição for verdadeira.', 'while vida > 0:'],
    def: ['Cria uma função.', 'def dobro(n):'], return: ['Termina a função e devolve um valor.', 'return total'], range: ['Uma sequência de números. O último não entra.', 'range(1, 4)'], len: ['O tamanho de uma lista ou de um texto.', 'len(lista)'], append: ['Coloca um item no fim da lista.', 'lista.append("uva")'], str: ['Transforma em texto.', 'str(10)'], int: ['Transforma em número inteiro.', 'int("10")'],
  },
  sql: {
    SELECT: ['Diz quais colunas você quer ver.', 'SELECT nome FROM pessoas'], FROM: ['Diz de qual tabela.', 'FROM discos'], WHERE: ['Filtra as linhas por uma condição.', 'WHERE ano > 1990'], 'ORDER BY': ['Coloca em ordem.', 'ORDER BY preco DESC'], LIMIT: ['Fica só com as primeiras linhas.', 'LIMIT 10'], 'GROUP BY': ['Junta linhas iguais para fazer contas.', 'GROUP BY artista'],
    COUNT: ['Conta linhas.', 'COUNT(*)'], SUM: ['Soma os valores de uma coluna.', 'SUM(preco)'], JOIN: ['Une duas tabelas.', 'JOIN discos ON ...'], ON: ['Diz onde as duas tabelas se encontram.', 'ON a.disco_id = b.id'], INSERT: ['Coloca uma linha nova.', "INSERT INTO t (nome) VALUES ('Lia')"], UPDATE: ['Muda linhas que já existem. Use sempre com `WHERE`.', 'UPDATE t SET preco = 5 WHERE id = 1'], DESC: ['Do maior para o menor.', 'ORDER BY ano DESC'],
  },
  java: {
    'System.out.println': ['Mostra uma linha na tela.', 'System.out.println("oi");'], int: ['Número inteiro.', 'int n = 3;'], double: ['Número com vírgula.', 'double p = 2.5;'], String: ['Texto, entre aspas duplas.', 'String s = "oi";'], boolean: ['Verdadeiro ou falso.', 'boolean ok = true;'], class: ['O molde de um objeto.', 'class Gato { }'],
    new: ['Cria um objeto a partir do molde.', 'new Gato()'], static: ['Pertence à classe, e não a um objeto. O `main` precisa disso.', 'static int dobro(int n)'], void: ['O método não devolve nada.', 'void falar()'], return: ['Devolve um valor e termina o método.', 'return n;'], for: ['Repete um trecho.', 'for (int i = 0; i < 3; i++)'], if: ['Decide se roda um trecho.', 'if (n > 0) { }'], this: ['Este objeto aqui.', 'this.nome = nome;'], ArrayList: ['Uma lista que cresce.', 'new ArrayList<String>()'], import: ['Traz uma ferramenta pronta para o arquivo.', 'import java.util.ArrayList;'],
  },
  c: {
    printf: ['Mostra texto. As lacunas `%d`, `%f` e `%s` recebem os valores.', 'printf("%d\\n", n);'], '#include': ['Traz ferramentas prontas.', '#include <stdio.h>'], main: ['O começo do programa.', 'int main(void) { }'], int: ['Número inteiro.', 'int n = 3;'], double: ['Número com vírgula.', 'double p = 2.5;'], char: ['Uma letra só.', "char c = 'a';"],
    while: ['Repete enquanto a condição for verdadeira.', 'while (n > 0) { }'], for: ['Repete contando.', 'for (int i = 0; i < 3; i++)'], if: ['Decide se roda um trecho.', 'if (n > 0) { }'], return: ['Termina a função. No `main`, 0 quer dizer "tudo certo".', 'return 0;'], void: ['Nada: a função não devolve valor.', 'void zerar(int *p)'], '%d': ['Lacuna para um número inteiro.', 'printf("%d", 3);'], '%s': ['Lacuna para um texto.', 'printf("%s", nome);'],
  },
  cpp: {
    cout: ['Leva algo para a tela.', 'cout << "oi" << endl;'], endl: ['Termina a linha.', 'cout << endl;'], '#include': ['Traz ferramentas prontas.', '#include <vector>'], string: ['Texto que sabe se juntar e se medir.', 'string s = "oi";'], vector: ['Uma lista que cresce.', 'vector<int> v = {1, 2};'], push_back: ['Coloca um item no fim.', 'v.push_back(3);'],
    class: ['O molde de um objeto.', 'class Robo { public: };'], public: ['O que vem depois pode ser usado de fora.', 'public:'], map: ['Guarda pares de chave e valor.', 'map<string, int> idade;'], sort: ['Coloca em ordem.', 'sort(v.begin(), v.end());'], for: ['Repete um trecho.', 'for (int n : v) { }'], int: ['Número inteiro.', 'int n = 3;'], 'using namespace std': ['Evita escrever `std::` toda hora.', 'using namespace std;'], void: ['A função não devolve valor.', 'void falar()'],
  },
  csharp: {
    'Console.WriteLine': ['Mostra uma linha na tela.', 'Console.WriteLine("oi");'], using: ['Traz ferramentas prontas.', 'using System;'], int: ['Número inteiro.', 'int n = 3;'], string: ['Texto, entre aspas duplas.', 'string s = "oi";'], bool: ['Verdadeiro ou falso.', 'bool vivo = true;'], class: ['O molde de um objeto.', 'class Heroi { }'], new: ['Cria um objeto a partir do molde.', 'new Heroi()'],
    public: ['Pode ser usado de fora da classe.', 'public int Vida = 100;'], static: ['Pertence à classe, e não a um objeto.', 'static void Main()'], void: ['O método não devolve nada.', 'void Pular()'], List: ['Uma lista que cresce.', 'new List<int>()'], foreach: ['Passa por cada item.', 'foreach (int n in lista) { }'], while: ['Repete enquanto a condição for verdadeira.', 'while (vida > 0) { }'], if: ['Decide se roda um trecho.', 'if (vida == 0) { }'], return: ['Devolve um valor.', 'return dano;'],
  },
  php: {
    echo: ['Mostra algo na página.', 'echo "oi";'], '<?php': ['Marca onde o PHP começa.', '<?php'], $: ['Toda variável começa com ele.', '$nome = "Lia";'], foreach: ['Passa por cada item do array.', 'foreach ($lista as $item) { }'], if: ['Decide se roda um trecho.', 'if ($n > 0) { }'], else: ['O outro caminho.', 'else { }'], function: ['Cria uma função.', 'function dobro($n) { }'], return: ['Devolve um valor.', 'return $total;'], '=>': ['Liga uma chave ao seu valor.', '["nome" => "Lia"]'], array: ['Uma lista ou um conjunto de pares.', '$a = [1, 2, 3];'],
  },
  go: {
    'fmt.Println': ['Mostra algo e pula de linha.', 'fmt.Println("oi")'], package: ['Diz a que pacote o arquivo pertence.', 'package main'], import: ['Traz um pacote.', 'import "fmt"'], func: ['Cria uma função. O tipo vem depois do nome.', 'func dobro(n int) int { }'], ':=': ['Cria uma variável e descobre o tipo.', 'n := 3'], for: ['O único laço do Go. Serve para tudo.', 'for i := 0; i < 3; i++ { }'], range: ['Entrega a posição e o item de cada volta.', 'for i, x := range lista { }'],
    struct: ['Junta várias informações em um tipo novo.', 'type Praia struct { Nome string }'], append: ['Devolve a fatia com mais um item.', 'lista = append(lista, 4)'], chan: ['Um canal, por onde tarefas trocam valores.', 'make(chan int)'], return: ['Devolve um valor.', 'return n * 2'], if: ['Decide se roda um trecho, sem parênteses.', 'if n > 0 { }'],
  },
};

const CONCEITOS = [
  ['Variável', 'Um nome que guarda um valor. Pense em uma caixa com etiqueta.'], ['Tipo', 'O que um valor é: número, texto, verdadeiro ou falso.'], ['Função', 'Um trecho de código com nome. Você escreve uma vez e chama quantas vezes quiser.'], ['Condição', 'Uma pergunta com resposta sim ou não. É o que o `if` usa para decidir.'],
  ['Laço', 'Um trecho que se repete.'], ['Laço infinito', 'Um laço cuja condição nunca fica falsa. O programa não termina sozinho.'], ['Lista', 'Vários valores em ordem. A primeira posição quase sempre é a 0.'], ['Objeto', 'Um conjunto de informações, e às vezes de ações, sobre uma coisa só.'], ['Classe', 'O molde de onde saem os objetos.'],
  ['Compilador', 'O programa que traduz o seu código para a máquina antes de rodar.'], ['Interpretador', 'O programa que lê e executa o seu código na hora.'], ['Bug', 'Um defeito no programa. Todo mundo que programa convive com eles.'], ['Sintaxe', 'As regras de escrita de uma linguagem, como a gramática.'], ['Comentário', 'Um texto para gente, que o computador ignora.'], ['Servidor', 'O computador que entrega o site ou os dados para o seu.'], ['Banco de dados', 'Onde os aplicativos guardam informação organizada em tabelas.'], ['Parâmetro', 'O valor que uma função recebe entre os parênteses.'], ['Biblioteca', 'Código pronto, escrito por outra pessoa, que você pode usar.'],
];

// Deixa as aulas prontas: número, trilha e o teste da saída exata, quando a aula tem `espera`.
for (const t of TRILHAS) {
  Object.assign(t, CARA[t.lang]);
  t.nivel ||= NIVEIS[t.lang];
  t.aulas.forEach((a, i) => {
    Object.assign(a, { lang: t.lang, trilha: t, numero: i + 1 });
    if (a.espera) a.testes = [...a.testes, [`saida.map(l => l.trimEnd()).join("\\n").trim() === ${JSON.stringify(a.espera)}`, 'Mostrar exatamente o resultado pedido', 'O que apareceu ainda está diferente do pedido. Veja a comparação logo abaixo, linha por linha.']];
  });
}
const AULAS = TRILHAS.flatMap(t => t.aulas);
const TRILHA = Object.fromEntries(TRILHAS.map(t => [t.lang, t]));
