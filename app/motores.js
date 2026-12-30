// Motores das linguagens que rodam em Workers (motores/*.js), do Java e do C#. Todos trabalham sem internet.
// Cada um responde { saida: [linhas], erro, testes, tabelas?, alerta? }, no mesmo formato de motor.js.

class Motor {
  constructor(arquivo, { modulo = false, nome = '', limite = 5000 } = {}) { Object.assign(this, { arquivo, modulo, nome, limite }); }
  ligar() {
    return this.pronto ??= new Promise((ok, erro) => {
      const w = this.worker = new Worker(this.arquivo, { type: this.modulo ? 'module' : 'classic', name: this.nome });
      const falhar = m => { this.desligar(); erro(new Error(m)); };
      const relogio = setTimeout(() => falhar('demorou'), 90000);
      w.onerror = e => { e.preventDefault(); clearTimeout(relogio); falhar(e.message); };
      w.onmessage = ({ data }) => { if (data.falhou) { clearTimeout(relogio); falhar(data.falhou); } if (data.pronto) { clearTimeout(relogio); ok(w); } };
    });
  }
  desligar() { this.worker?.terminate(); this.worker = this.pronto = null; }
  async rodar(dados, aoParte, aoEtapa) {
    let w;
    try { w = await this.ligar(); } catch (e) { return { erro: { tipo: 'quebrou', original: e.message, linha: null } }; }
    return new Promise(ok => {
      let relogio = setTimeout(() => parar('quebrou'), 60000);
      const parar = (tipo, original = '') => { clearTimeout(relogio); this.desligar(); ok({ erro: { tipo, original, linha: null } }); };
      w.onerror = e => { e.preventDefault(); parar('quebrou', e.message); };
      w.onmessage = ({ data }) => {
        if ('parte' in data) aoParte(data.parte);
        if (data.etapa) {
          aoEtapa(data.etapa);
          if (data.etapa === 'rodando') { clearTimeout(relogio); relogio = setTimeout(() => parar('tempo'), this.limite); }
        }
        if (data.falhou) parar('quebrou', data.falhou);
        if (data.fim) { clearTimeout(relogio); ok(data.fim); }
      };
      w.postMessage(dados);
    });
  }
}

const MOTORES = {
  ts: new Motor('motores/ts.js'),
  sql: new Motor('motores/sql.js', { limite: 4000 }),
  c: new Motor('motores/clang.js', { modulo: true, nome: 'c' }),
  cpp: new Motor('motores/clang.js', { modulo: true, nome: 'cpp' }),
  php: new Motor('motores/php.js', { modulo: true }),
  go: new Motor('motores/go.js'),
  java: {
    async rodar({ codigo }, aoParte, aoEtapa) {
      try {
        if (!window.JavaWasm) await new Promise((ok, erro) => document.head.append(Object.assign(document.createElement('script'), { src: 'motores/java/java-wasm.iife.js', onload: ok, onerror: erro })));
        this.pronto ??= JavaWasm.createRuntime({ baseUrl: 'app://primeira/motores/java/' });
        const j = await this.pronto;
        aoEtapa('compilando');
        // O pacote não avisa quando o programa começa: 15 segundos cobrem a compilação e deixam folga.
        let relogio;
        const r = await Promise.race([j.run(codigo, { mainClass: 'Main' }), new Promise(ok => { relogio = setTimeout(ok, 15000); })]);
        clearTimeout(relogio);
        if (!r) { this.desligar(); return { erro: { tipo: 'tempo', original: '', linha: null } }; }
        aoParte(r.stdout.slice(0, 200000));
        if (r.ok) return { erro: null };
        const m = /Main\.java:(\d+): ([\s\S]+)/.exec(r.stderr);
        return { erro: { original: (m ? m[2] : r.stderr || 'erro').split('\n').slice(0, 2).join(' ').trim(), linha: m ? +m[1] : null } };
      } catch (e) { this.desligar(); return { erro: { tipo: 'quebrou', original: String(e), linha: null } }; }
    },
    desligar() { this.pronto?.then(j => j.destroy(), () => {}); this.pronto = null; },
  },
  csharp: {
    async rodar({ codigo }, aoParte, aoEtapa) {
      aoEtapa('compilando');
      ouvinteCsharp = aoParte;
      return ponte.csharp(codigo);
    },
    desligar() {},
  },
};
let ouvinteCsharp = () => {};
window.ponte?.aoCsharp(t => ouvinteCsharp(t));

// Só um motor grande fica ligado de cada vez, para não ocupar a memória do computador.
function desligarMotores(menos) {
  for (const [lang, m] of Object.entries(MOTORES)) if (lang !== menos) m.desligar();
  if (menos !== 'python' && typeof python !== 'undefined' && python) { python.then(w => w.terminate(), () => {}); python = null; }
}

const LINHA_PHP = /^(?:PHP )?(Parse error|Fatal error|Warning|Deprecated): (?:Uncaught )?([\s\S]+?) in php-wasm run script(?::(\d+)| on line (\d+))[\s\S]*$/m;

async function rodarMotor(aula, codigo, aoImprimir = () => {}, aoEtapa = () => {}) {
  const { lang } = aula, limpo = semComentarios(codigo, lang), testes = aula.testes.map(t => t[0]);
  let tudo = '';
  const guarda = t => { tudo += t; aoImprimir(t); };
  let r = await MOTORES[lang].rodar({ lang, codigo, limpo, banco: aula.banco, testes }, guarda, aoEtapa);
  if (lang === 'ts' && !r.erro) return { ...(await rodarJS({ ...aula, testes: aula.testes }, r.js, aoImprimir, limpo)), alerta: null };
  if (lang === 'go' && r.cru) {
    guarda(r.cru.partes.filter(p => !/^\S*\d+:\d+: panic/.test(p)).join('').slice(0, 200000));
    const panico = r.cru.partes.find(p => /panic/.test(p)), m = /^(?:\S*?)(\d+):\d+: ([\s\S]+)/.exec(r.cru.erro || '');
    r = { erro: r.cru.erro ? { original: m ? m[2] : r.cru.erro, linha: m ? +m[1] : panico ? +(/(\d+):\d+/.exec(panico) || [])[1] || null : null } : null };
  }
  if (lang === 'php' && !r.erro) {
    const m = LINHA_PHP.exec(tudo);
    if (m) { tudo = tudo.slice(0, m.index); r = { erro: { original: `${m[1]}: ${m[2].trim()}`, linha: +(m[3] || m[4]) } }; }
  }
  if (r.erro) r.erro = { tipo: 'codigo', linha: null, ...r.erro };
  const saida = tudo.replace(/\r/g, '').replace(/\n$/, '').split('\n').slice(0, 5000);
  if (saida.length === 1 && !saida[0]) saida.pop();
  const notas = r.testes || testes.map(t => { try { return !r.erro && !!new Function('saida', 'codigo', 'return (' + t + ')')(saida, limpo); } catch { return false; } });
  return { saida, tabelas: r.tabelas, alerta: r.alerta, erro: r.erro || null, testes: r.erro ? testes.map(() => false) : notas };
}

/* ---------- Erros destas linguagens, em português ---------- */

const PONTO = ['Falta um ponto e vírgula', 'Cada instrução termina com `;`. Olhe também o fim da linha de cima, porque o aviso costuma aparecer na linha seguinte.'];
const FECHA = ['Algo abriu e não fechou', 'Conte os pares: cada `{` precisa do seu `}`, cada `(` do seu `)`, e cada aspa da sua.'];
const DIVIDE = ['Não dá para dividir por zero', 'Confira o valor que está depois da barra.'];
const FORA = ['Essa posição não existe', 'A contagem começa em 0. Em uma lista com 3 itens, as posições são 0, 1 e 2.'];
const VAZIO = ['Você usou algo que está vazio', 'A variável não guardava nada (`null`) quando você pediu algo dela. Dê um valor antes.'];
const nome = m => [`O nome \`${m[1]}\` não existe`, `O compilador procurou \`${m[1]}\` e não achou. Confira se ele foi criado antes, se está escrito igual nos dois lugares (maiúscula conta) e, se era um texto, se faltaram as aspas.`];
const tipo = (veio, quer) => [`Aqui cabe \`${quer}\`, mas veio \`${veio}\``, 'Cada variável só aceita o tipo com que foi criada. Troque o valor ou troque o tipo.'];

const ERROS_C = [
  [/^use of undeclared identifier 'cout'|^use of undeclared identifier '(endl|string|vector)'/, () => ['Faltou o std::', 'Escreva `std::cout`, ou coloque `using namespace std;` no topo.']],
  [/^use of undeclared identifier '(.+?)'/, nome],
  [/^call to undeclared (?:library )?function '(.+?)'/, m => [`A função \`${m[1]}\` não foi encontrada`, m[1] === 'printf' ? 'Para usar `printf`, o programa precisa começar com `#include <stdio.h>`.' : m[1] === 'strlen' ? 'Para usar `strlen`, coloque `#include <string.h>` no topo.' : 'Confira se o nome está certo e se ela foi escrita antes do `main`.']],
  [/^expected ';'/, () => PONTO],
  [/^expected (?:'[)}\]]'|expression)|^expected (?:function body|identifier)/, () => ['Falta alguma coisa nesta linha', 'O compilador esperava outro símbolo aqui. Confira parênteses, chaves, vírgulas e o fim da linha de cima.']],
  [/^missing terminating/, () => ['Falta fechar as aspas', 'Texto usa aspas duplas nos dois lados, na mesma linha.']],
  [/^unknown type name '(.+?)'/, m => [`O tipo \`${m[1]}\` não existe`, /^(String|str|string)$/.test(m[1]) ? 'Em C, texto é `char nome[] = "Lia";`. Em C++, use `std::string`.' : 'Confira a escrita: `int`, `double`, `char`, `void`.']],
  [/^redefinition of '(.+?)'/, m => [`\`${m[1]}\` já foi criado antes`, 'Escreva o tipo só na primeira vez. Depois, para trocar o valor, use só o nome.']],
  [/^cannot assign to variable '(.+?)' with const/, m => [`\`${m[1]}\` é const e não muda`, 'Se o valor precisa mudar, crie sem `const`.']],
  [/^(?:cannot initialize|incompatible|no viable|assigning to)/, () => ['Esse valor não cabe nessa variável', 'O tipo do valor é diferente do tipo da variável. Confira se há texto onde deveria haver número, ou o contrário.']],
  [/^too (few|many) arguments/, m => [m[1] === 'few' ? 'Faltou um valor na chamada da função' : 'Sobrou um valor na chamada da função', 'Conte os valores entre os parênteses e compare com os que a função pede.']],
  [/^no matching function/, () => ['Nenhuma função aceita esses valores', 'Confira a quantidade e o tipo dos valores entre os parênteses.']],
  [/^'(.+)' file not found/, m => [`Não achei \`${m[1]}\``, 'Confira a escrita do `#include`. Os mais usados são `<stdio.h>` em C e `<iostream>` em C++.']],
  [/^extraneous closing brace/, () => ['Sobrou um }', 'Há uma chave fechando algo que nunca abriu.']],
  [/^undefined symbol: main/, () => ['Falta a função main', 'Todo programa em C começa por ela: `int main(void) { ... }`.']],
  [/^undefined symbol/, () => ['Uma função foi prometida, mas não escrita', 'Escreva o corpo dela, com as chaves e o código dentro.']],
  [/divide by zero/, () => DIVIDE],
  [/out of bounds|unreachable/, () => ['O programa mexeu em memória que não é dele', 'Confira as posições dos vetores e os ponteiros. A última posição é o tamanho menos 1.']],
];

const ERROS_NOVOS = {
  c: ERROS_C, cpp: ERROS_C,
  ts: [
    [/^TS2322: Type '(.+?)' is not assignable to type '(.+?)'/, m => tipo(m[1], m[2])],
    [/^TS2345: Argument of type '(.+?)' is not assignable to parameter of type '(.+?)'/, m => [`A função pede \`${m[2]}\` e recebeu \`${m[1]}\``, 'Troque o valor entre os parênteses por um do tipo certo.']],
    [/^TS(?:2304|2552): Cannot find name '(.+?)'/, nome],
    [/^TS(?:2339|2551): Property '(.+?)' does not exist/, m => [`\`${m[1]}\` não existe nesse valor`, 'O TypeScript conhece o formato do objeto e não achou essa parte nele. Confira a escrita ou acrescente o campo no tipo.']],
    [/^TS2741: Property '(.+?)' is missing/, m => [`Faltou o campo \`${m[1]}\``, 'O tipo diz que ele é obrigatório. Escreva o campo no objeto ou marque como opcional com `?` no tipo.']],
    [/^TS7006: Parameter '(.+?)'/, m => [`Diga o tipo de \`${m[1]}\``, `Escreva, por exemplo, \`${m[1]}: number\` ou \`${m[1]}: string\`.`]],
    [/^TS2554/, () => ['A quantidade de valores não bate', 'Conte os valores entre os parênteses e compare com os que a função pede.']],
    [/^TS2588/, () => ['Você tentou mudar um const', 'Se o valor precisa mudar, crie com `let`.']],
    [/^TS(?:2531|2532|18047|18048)/, () => ['Esse valor pode estar vazio', 'Confira com um `if` antes de usar, ou use `?.`.']],
    [/^TS(?:2355|2366)/, () => ['A função promete devolver algo e não devolve', 'Coloque um `return` com o valor do tipo prometido.']],
    [/^TS1\d{3}/, () => FECHA],
  ],
  sql: [
    [/no such table: (.+)/, m => [`A tabela \`${m[1]}\` não existe`, 'Confira o nome depois de `FROM`. As tabelas da aula aparecem logo acima do editor.']],
    [/no such column: (.+)/, m => [`A coluna \`${m[1]}\` não existe`, 'Confira o nome na tabela. Se era um texto, ele precisa de aspas simples: `\'Lia\'`.']],
    [/near "(.+)": syntax/, m => [`O SQL se perdeu perto de \`${m[1]}\``, 'Confira a ordem: `SELECT` colunas `FROM` tabela `WHERE` condição `ORDER BY` coluna. Veja também se falta uma vírgula ou se sobrou uma.']],
    [/incomplete input/, () => ['O comando ficou pela metade', 'Falta uma parte no final, como o nome da tabela, uma condição ou um parêntese.']],
    [/unrecognized token/, () => ['Tem um símbolo que o SQL não conhece', 'Quase sempre é uma aspa que abriu e não fechou.']],
    [/ambiguous column name: (.+)/, m => [`\`${m[1]}\` existe nas duas tabelas`, 'Diga de qual tabela você fala: `tabela.coluna`.']],
    [/values for (\d+) columns|has (\d+) columns but/, () => ['A quantidade de valores não bate com a de colunas', 'Cada coluna citada precisa de um valor, na mesma ordem.']],
    [/UNIQUE|NOT NULL/, () => ['A tabela não aceitou esses dados', 'Há um valor repetido onde não pode, ou um valor obrigatório que ficou vazio.']],
  ],
  java: [
    [/^cannot find symbol.*symbol: +\w+ (\w+)/, nome],
    [/^cannot find symbol/, () => ['Um nome desta linha não existe', 'Confira a escrita de cada nome. Em Java, maiúscula conta: é `String` e `System`, mas `int` e `out`.']],
    [/^';' expected/, () => PONTO],
    [/^incompatible types: possible lossy conversion from (\w+) to (\w+)/, m => [`Um \`${m[1]}\` não cabe em um \`${m[2]}\``, 'O Java não corta números sozinho. Use o tipo maior, ou converta com `(int)`.']],
    [/^incompatible types: (?:java\.lang\.)?(\S+) cannot be converted to (?:java\.lang\.)?(\S+)/, m => tipo(m[1], m[2])],
    [/^missing return statement/, () => ['O método promete devolver algo e não devolve', 'Coloque um `return` com um valor do tipo prometido.']],
    [/^variable (\S+) is already defined/, m => [`\`${m[1]}\` já foi criado antes`, 'Escreva o tipo só na primeira vez.']],
    [/^variable (\S+) might not have been/, m => [`\`${m[1]}\` ainda não tem valor`, 'Dê um valor a ela antes de usar.']],
    [/^cannot assign a value to final/, () => ['Um valor final não muda', 'Se ele precisa mudar, tire o `final`.']],
    [/^unclosed string/, () => ['Falta fechar as aspas', 'Texto usa aspas duplas nos dois lados, na mesma linha.']],
    [/^(reached end of file|class, interface)/, () => FECHA],
    [/^non-static/, () => ['O main só chama métodos static', 'Acrescente `static` ao método, ou crie um objeto antes e chame por ele.']],
    [/main class|not found: Main/i, () => ['Falta a classe Main', 'O programa precisa de `public class Main` com `public static void main(String[] args)`.']],
    [/expected/, () => FECHA],
    [/out of bounds/, () => FORA], [/null pointer/, () => VAZIO], [/divide by zero|by zero/, () => DIVIDE],
  ],
  csharp: [
    [/^CS0103.*?[""'“«](\w+)[""'”»]/, nome], [/^CS0103/, () => ['Um nome desta linha não existe', 'Confira se ele foi criado antes e se está escrito igual. Maiúscula conta.']],
    [/^CS1002/, () => PONTO],
    [/^CS0029|^CS0266/, () => ['Esse valor não cabe nessa variável', 'O tipo do valor é diferente do tipo da variável. `int` guarda número inteiro, `string` guarda texto entre aspas duplas.']],
    [/^CS0117|^CS1061/, () => ['Isso não existe nesse objeto', 'Confira a palavra depois do ponto. É `Console.WriteLine`, com W e L maiúsculos.']],
    [/^CS0246/, () => ['Esse tipo não existe aqui', 'Confira a escrita. Para listas, coloque `using System.Collections.Generic;` no topo.']],
    [/^CS0161/, () => ['O método promete devolver algo e não devolve', 'Coloque um `return` com um valor do tipo prometido.']],
    [/^CS0128/, () => ['Esse nome já foi criado antes', 'Escreva o tipo só na primeira vez.']],
    [/^CS0165/, () => ['A variável ainda não tem valor', 'Dê um valor a ela antes de usar.']],
    [/^CS0120/, () => ['O Main só chama métodos static', 'Acrescente `static` ao método, ou crie um objeto antes.']],
    [/^CS0131/, () => ['O sinal = está no lugar errado', 'Para comparar, use `==`.']],
    [/^CS1010/, () => ['Falta fechar as aspas', 'Texto usa aspas duplas nos dois lados, na mesma linha.']],
    [/^CS1056/, () => ['Tem um símbolo que este compilador não conhece', 'O compilador que vem no Windows não aceita `$"..."`. Junte textos com `+`.']],
    [/^CS15|^CS1513|^CS1514|^CS1026|^CS1003|^CS1525/, () => FECHA],
    [/^IndexOutOfRange|^ArgumentOutOfRange/, () => FORA], [/^NullReference/, () => VAZIO], [/^DivideByZero/, () => DIVIDE],
    [/^FormatException/, () => ['Esse texto não vira número', 'O texto precisa ter só algarismos: `int.Parse("20")`.']],
    [/^KeyNotFound/, () => ['Essa chave não existe no dicionário', 'Confira se ela foi criada e se está escrita igual.']],
    [/^StackOverflow/, () => ['Um método chamou a si mesmo sem parar', 'Veja quando ele deveria parar.']],
    [/^SemMain/, () => ['Falta o Main', 'O programa começa por `static void Main()`, dentro de uma classe.']],
  ],
  php: [
    [/Undefined variable (\$\w+)/, m => [`A variável \`${m[1]}\` não existe`, 'Confira se ela recebeu um valor antes e se está escrita igual. Dentro de uma função, só existem as variáveis dela.']],
    [/Undefined constant "(\w+)"/, m => [`O PHP não conhece \`${m[1]}\``, `Se é uma variável, faltou o cifrão: \`$${m[1]}\`. Se é um texto, faltaram as aspas.`]],
    [/undefined function (\w+)/, m => [`A função \`${m[1]}\` não existe`, 'Confira a escrita do nome.']],
    [/Undefined array key/, () => ['Essa posição não existe no array', 'A contagem começa em 0. Se a chave é um texto, confira se está escrita igual.']],
    [/unexpected end of file/, () => FECHA],
    [/Parse error.*unexpected/, () => ['O PHP se perdeu nesta linha', 'Quase sempre falta um `;` no fim da linha de cima. Confira também aspas, parênteses e o cifrão das variáveis.']],
    [/non-numeric|Unsupported operand/, () => ['Texto e número não se somam', 'Em PHP, `+` só soma números. Para juntar textos, use o ponto: `"Oi, " . $nome`.']],
    [/Too few arguments/, () => ['Faltou um valor na chamada da função', 'Conte os valores entre os parênteses.']],
    [/Division by zero/, () => DIVIDE],
  ],
  go: [
    [/^undefined: (.+)/, nome],
    [/(.+) declared and not used|declared but not used/, () => ['Uma variável foi criada e não foi usada', 'O Go não deixa sobrar variável. Use ou apague.']],
    [/imported and not used/, () => ['Um import não foi usado', 'O Go não deixa sobrar import. Use ou apague.']],
    [/cannot use (.+?) (?:\(.+?\) )?as type (\S+)|cannot use type (\S+) as type (\S+)/, m => tipo(m[3] || m[1], m[4] || m[2])],
    [/mismatched types/, () => ['Dois tipos diferentes na mesma conta', 'O Go não mistura tipos. Converta um deles, como em `float64(x)`.']],
    [/no new variables/, () => ['Essa variável já existe', '`:=` cria uma variável. Para trocar o valor, use só `=`.']],
    [/index out of range/, () => FORA], [/divide by zero|division by zero/, () => DIVIDE], [/nil pointer/, () => VAZIO],
    [/undefined selector|has no symbol|undefined: fmt/, () => ['Esse nome não existe no pacote', 'Em Go, o que vem de um pacote começa com maiúscula: `fmt.Println`.']],
    [/expected/, () => ['O Go se perdeu nesta linha', 'Confira chaves, parênteses e aspas. A chave `{` precisa ficar na mesma linha do `func`, `if` ou `for`.']],
  ],
};
