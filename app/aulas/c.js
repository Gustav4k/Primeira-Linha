var C = corpo => '#include <stdio.h>\n\nint main(void) {\n' + corpo.split('\n').map(l => l && '    ' + l).join('\n') + '\n    return 0;\n}\n';
TRILHAS.push({
  lang: 'c', nome: 'C', nivel: 'Para quem quer ver por dentro',
  resumo: 'Perto da máquina. Windows, Linux e o próprio Python têm C por baixo.',
  aulas: [
    {
      id: 'c-1', tipo: 'escrever', titulo: 'Falando com a máquina',
      explica: [
        'C é de 1972 e continua em quase tudo. O seu código passa por um **compilador**, que o traduz inteiro para a língua da máquina antes de rodar.',
        '`#include <stdio.h>` traz as ferramentas de entrada e saída. A função `main` é o começo, e `return 0` avisa que deu tudo certo.',
        '`printf` mostra texto. O `\\n` pula de linha, porque o C só faz o que você manda.',
      ],
      exemplo: { codigo: C(R`printf("Ligando motores\n");
printf("Pronto\n");`), sai: 'Ligando motores\nPronto' },
      tarefa: 'Mostre `Terra` e, na linha de baixo, `Lua`.',
      inicio: C('// escreva aqui'),
      resposta: C(R`printf("Terra\n");
printf("Lua\n");`),
      porque: ['Sem o `\\n`, sairia `TerraLua`, tudo grudado.', 'Um `printf` só também resolve: `printf("Terra\\nLua\\n");`.'],
      dicas: ['Use `printf("...");`.', 'O `\\n` fica dentro das aspas.', 'Não esqueça o `;` no fim de cada linha.'],
      espera: 'Terra\nLua', testes: [],
    },
    {
      id: 'c-2', tipo: 'escrever', titulo: 'Lacunas no texto',
      explica: [
        'O `printf` usa lacunas. `%d` marca o lugar de um número inteiro, `%.2f` o de um número com vírgula, com 2 casas, e `%s` o de um texto.',
        'Os valores vêm depois, separados por vírgula, na mesma ordem das lacunas.',
      ],
      exemplo: { codigo: C(R`int andar = 7;
double altura = 21.5;
printf("Andar %d, a %.1f metros\n", andar, altura);`), sai: 'Andar 7, a 21.5 metros' },
      tarefa: 'Crie `int litros = 5;` e `double preco = 6.2;`. Mostre `5 litros a 6.20`, usando as duas variáveis.',
      inicio: C(''),
      resposta: C(R`int litros = 5;
double preco = 6.2;
printf("%d litros a %.2f\n", litros, preco);`),
      porque: ['O `.2` pede duas casas depois do ponto. Por isso 6.2 aparece como 6.20.', 'Trocar as lacunas de lugar não dá erro, mas mostra números malucos: o C lê a memória do jeito que você disser.'],
      dicas: ['São duas lacunas: `%d` e `%.2f`.', 'O texto é `"%d litros a %.2f\\n"`.', 'Depois do texto, os valores: `, litros, preco`.'],
      espera: '5 litros a 6.20',
      testes: [[R`/%d/.test(codigo) && /%\.2f/.test(codigo)`, 'Usar as lacunas %d e %.2f', 'Use `%d` para os litros e `%.2f` para o preço.'], [R`/,\s*litros\s*,\s*preco/.test(codigo)`, 'Passar as variáveis na ordem', 'Depois do texto, passe `litros` e `preco`.']],
    },
    {
      id: 'c-3', tipo: 'escrever', titulo: 'Enquanto der',
      explica: ['O `while` repete enquanto a condição for verdadeira. Ele é bom quando você não sabe quantas voltas serão.', 'Lembre de mudar alguma coisa a cada volta. Se nada muda, o laço não acaba. O app para o programa por você, mas é bom perceber antes.'],
      exemplo: { codigo: C(R`int agua = 3;
while (agua > 0) {
    printf("restam %d\n", agua);
    agua = agua - 1;
}`), sai: 'restam 3\nrestam 2\nrestam 1' },
      tarefa: 'Comece com `int n = 40;`. Enquanto `n` for maior que 1, mostre `n` e divida por 2.',
      inicio: C('int n = 40;'),
      resposta: C(R`int n = 40;
while (n > 1) {
    printf("%d\n", n);
    n = n / 2;
}`),
      porque: ['5 dividido por 2 dá 2, e não 2,5: entre inteiros, o C corta a parte depois da vírgula.', 'Dividir sempre pela metade chega ao fim muito rápido. Várias buscas em computador usam essa ideia.'],
      dicas: ['A condição é `n > 1`.', 'Primeiro mostre, depois divida.', '`n = n / 2;`'],
      espera: '40\n20\n10\n5\n2',
      testes: [[R`/while\s*\(|for\s*\(/.test(codigo)`, 'Usar um laço', 'Use `while (n > 1)`.']],
    },
    {
      id: 'c-4', tipo: 'escrever', titulo: 'Uma fileira de valores',
      explica: ['Um **vetor** guarda vários valores do mesmo tipo, lado a lado. `int v[3] = {5, 8, 2};` cria uma fileira de três.', 'A primeira posição é a 0. Em um vetor de 3, a última é a 2. O C **não confere** isso para você: ler a posição 3 traz lixo da memória.'],
      exemplo: { codigo: C(R`int v[3] = {5, 8, 2};
for (int i = 0; i < 3; i++) {
    printf("%d ", v[i]);
}
printf("\n");`), sai: '5 8 2 ' },
      tarefa: 'Com o vetor `temp`, encontre a **maior** temperatura e mostre `Maior: 31`.',
      inicio: C('int temp[4] = {24, 31, 19, 28};'),
      resposta: C(R`int temp[4] = {24, 31, 19, 28};
int maior = temp[0];
for (int i = 1; i < 4; i++) {
    if (temp[i] > maior) {
        maior = temp[i];
    }
}
printf("Maior: %d\n", maior);`),
      porque: ['Você supõe que o primeiro é o maior e troca de ideia sempre que aparece um maior ainda.', 'Começar `maior` com `temp[0]`, e não com 0, faz funcionar até com temperaturas negativas.'],
      dicas: ['Guarde o primeiro em `int maior = temp[0];`.', 'Passe pelos outros com `for`.', 'Se `temp[i] > maior`, troque o valor de `maior`.'],
      espera: 'Maior: 31',
      testes: [[R`/for\s*\(|while\s*\(/.test(codigo) && /if\s*\(/.test(codigo)`, 'Procurar com laço e if', 'Percorra o vetor e compare cada valor.']],
    },
    {
      id: 'c-5', tipo: 'escrever', titulo: 'O endereço das coisas',
      explica: [
        'Esta é a ideia mais famosa do C. Toda variável mora em um lugar da memória, e esse lugar tem um **endereço**. `&x` quer dizer "o endereço de x".',
        'Um **ponteiro** é uma variável que guarda um endereço. `int *p = &x;` cria um. Depois, `*p` quer dizer "o que está nesse endereço".',
      ],
      exemplo: { codigo: C(R`int x = 10;
int *p = &x;
*p = 25;
printf("%d\n", x);`), sai: '25' },
      tarefa: 'Complete a função `zerar`, que recebe o endereço de um inteiro e coloca 0 lá. No `main`, use a função em `pontos` e mostre `Pontos: 0`.',
      inicio: '#include <stdio.h>\n\nvoid zerar(int *p) {\n    // coloque 0 no lugar para onde p aponta\n}\n\nint main(void) {\n    int pontos = 99;\n    \n    printf("Pontos: %d\\n", pontos);\n    return 0;\n}\n',
      resposta: '#include <stdio.h>\n\nvoid zerar(int *p) {\n    *p = 0;\n}\n\nint main(void) {\n    int pontos = 99;\n    zerar(&pontos);\n    printf("Pontos: %d\\n", pontos);\n    return 0;\n}\n',
      porque: ['Sem o ponteiro, a função receberia só uma cópia do 99, e o original ficaria igual.', '`p` é o endereço, como o número de uma casa. `*p` é quem mora nela.'],
      dicas: ['Dentro da função: `*p = 0;`.', 'O `main` precisa mandar o endereço, e não o valor.', 'Chame com `zerar(&pontos);`.'],
      espera: 'Pontos: 0',
      testes: [[R`/\*\s*p\s*=\s*0/.test(codigo)`, 'Escrever pelo ponteiro', 'Dentro de `zerar`, use `*p = 0;`.'], [R`/zerar\s*\(\s*&\s*pontos\s*\)/.test(codigo)`, 'Mandar o endereço', 'Chame `zerar(&pontos);`.']],
    },
    {
      id: 'c-6', tipo: 'adivinhar', titulo: 'Texto é uma fileira de letras',
      explica: ['Em C, um texto é um vetor de letras. No fim, o compilador coloca uma letra invisível, `\\0`, para marcar onde acaba.', 'Dá para ler e trocar cada letra pela posição. Uma letra sozinha usa aspas **simples**: `\'a\'`.'],
      exemplo: { codigo: C(R`char cor[] = "rosa";
printf("%c\n", cor[0]);
printf("%s\n", cor);`), sai: 'r\nrosa' },
      tarefa: 'O que aparece na tela?',
      codigo: C(R`char bicho[] = "gato";
bicho[0] = 'p';
printf("%s\n", bicho);`),
      resposta: 'pato',
      erros: { gato: 'A segunda linha trocou uma das letras.', p: 'Só a primeira letra mudou. `%s` mostra o texto inteiro.', pgato: 'A letra foi trocada, e não acrescentada.' },
      porque: ['A posição 0 é o `g`. Ele foi trocado por `p`, e o resto ficou igual.', '`%s` mostra as letras uma por uma até achar o `\\0`.'],
      dicas: ['Qual letra está na posição 0?', 'A linha do meio troca essa letra.', 'O resto da palavra continua no lugar.'],
      testes: [],
    },
    {
      id: 'c-7', tipo: 'escrever', titulo: 'Desafio: inverter a fileira', prova: true,
      explica: ['Um clássico das provas de programação: deixar um vetor de trás para a frente, sem criar outro.', 'Para trocar dois valores de lugar, você precisa de um terceiro espaço. Pense em trocar o conteúdo de dois copos.'],
      exemplo: { codigo: C(R`int a = 1, b = 2;
int copo = a;
a = b;
b = copo;
printf("%d %d\n", a, b);`), sai: '2 1' },
      tarefa: 'Inverta o vetor `v` e mostre os valores separados por espaço: `9 7 5 3 1`.',
      inicio: C(R`int v[5] = {1, 3, 5, 7, 9};

// inverta aqui

for (int i = 0; i < 5; i++) {
    printf("%d ", v[i]);
}
printf("\n");`),
      resposta: C(R`int v[5] = {1, 3, 5, 7, 9};

for (int i = 0; i < 5 / 2; i++) {
    int copo = v[i];
    v[i] = v[4 - i];
    v[4 - i] = copo;
}

for (int i = 0; i < 5; i++) {
    printf("%d ", v[i]);
}
printf("\n");`),
      porque: ['O par da posição `i` é a posição `4 - i`: 0 com 4, 1 com 3. O do meio não precisa mudar.', 'O laço vai só até a metade. Se fosse até o fim, trocaria tudo de novo e voltaria ao começo.'],
      dicas: ['Troque o primeiro com o último, o segundo com o penúltimo.', 'O par de `v[i]` é `v[4 - i]`.', 'Pare na metade: `i < 5 / 2`.'],
      testes: [
        [R`saida.join(" ").trim() === "9 7 5 3 1"`, 'Mostrar 9 7 5 3 1', 'O vetor ainda não está invertido.'],
        [R`/v\[[^\]]+\]\s*=\s*[^=;{]+;/.test(codigo)`, 'Trocar os valores dentro de v', 'Mude o próprio vetor, em vez de só mostrar de trás para a frente.'],
      ],
    },
  ],
});
