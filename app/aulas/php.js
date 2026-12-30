TRILHAS.push({
  lang: 'php', nome: 'PHP', nivel: 'Depois do HTML',
  resumo: 'O lado de trás de muitos sites: monta a página antes de ela chegar até você.',
  aulas: [
    {
      id: 'php-1', tipo: 'escrever', titulo: 'Do outro lado do site',
      explica: [
        'O PHP roda no **servidor**, o computador que entrega o site. Quando a página chega ao navegador, o trabalho dele já terminou.',
        'Todo código PHP começa com `<?php`. Variáveis começam com cifrão, como `$nome`, e `echo` mostra algo.',
        'Para juntar textos, o PHP usa o **ponto**, e não o `+`.',
      ],
      exemplo: { codigo: R`<?php
$cidade = "Belém";
echo "Bom dia, " . $cidade . "!";`, sai: 'Bom dia, Belém!' },
      tarefa: 'Crie `$bebida` com `"mate"` e mostre `Hoje eu quero mate`.',
      inicio: '<?php\n',
      resposta: R`<?php
$bebida = "mate";
echo "Hoje eu quero " . $bebida;`,
      porque: ['O cifrão faz parte do nome. Sem ele, o PHP acha que é outra coisa.', 'O ponto cola textos exatamente como estão, então o espaço depois de "quero" fica dentro das aspas.'],
      dicas: ['Toda variável começa com `$`.', 'Cada linha termina com `;`.', '`echo "Hoje eu quero " . $bebida;`'],
      espera: 'Hoje eu quero mate',
      testes: [[R`/\$bebida\s*=\s*["']mate["']/.test(codigo)`, 'Criar $bebida', 'Falta `$bebida = "mate";`.'], [R`(codigo.match(/\$bebida/g) || []).length > 1`, 'Usar a variável na frase', 'Junte `$bebida` à frase com um ponto.']],
    },
    {
      id: 'php-2', tipo: 'consertar', titulo: 'Aspas que enxergam',
      explica: [
        'Dentro de aspas **duplas**, o PHP troca o nome da variável pelo valor dela. Dentro de aspas **simples**, ele mostra o texto exatamente como está.',
        'Para pular de linha, use `\\n`, que também só funciona nas aspas duplas.',
      ],
      exemplo: { codigo: R`<?php
$gato = "Mingau";
echo "O gato é $gato\n";
echo 'O gato é $gato';`, sai: 'O gato é Mingau\nO gato é $gato' },
      tarefa: 'O programa mostra `Faltam $dias dias`. Conserte para mostrar `Faltam 9 dias`.',
      inicio: R`<?php
$dias = 9;
echo 'Faltam $dias dias';`,
      resposta: R`<?php
$dias = 9;
echo "Faltam $dias dias"; // aspas duplas enxergam a variável`,
      porque: ['As aspas simples não olham para dentro do texto. As duplas olham.', 'Também daria certo com o ponto: `\'Faltam \' . $dias . \' dias\'`.'],
      dicas: ['O cifrão apareceu na tela. Por quê?', 'Troque o tipo de aspas.', '`echo "Faltam $dias dias";`'],
      espera: 'Faltam 9 dias',
      testes: [[R`/echo[\s\S]*\$dias/.test(codigo)`, 'Usar a variável, não o número', 'Mostre o valor de `$dias`, sem escrever o 9 na frase.']],
    },
    {
      id: 'php-3', tipo: 'escrever', titulo: 'Decidir o que mostrar',
      explica: [
        'O `if` funciona como em JavaScript: condição entre parênteses, código entre chaves e `else` para o outro caso.',
        'Em um site, é ele quem decide se você vê "Entrar" ou "Sair".',
      ],
      exemplo: { codigo: R`<?php
$idade = 15;
if ($idade >= 18) {
  echo "Entrada liberada";
} else {
  echo "Só com responsável";
}`, sai: 'Só com responsável' },
      tarefa: 'Com `$estoque` valendo `0`, mostre `Disponível` se ele for maior que 0. Se não for, mostre `Esgotado`.',
      inicio: '<?php\n$estoque = 0;\n',
      resposta: R`<?php
$estoque = 0;
if ($estoque > 0) {
  echo "Disponível";
} else {
  echo "Esgotado";
}`,
      porque: ['0 não é maior que 0, então a condição é falsa e o PHP vai para o `else`.', 'Troque o valor de `$estoque` para 5 e rode de novo: a resposta muda sozinha.'],
      dicas: ['A condição é `$estoque > 0`.', 'Cada caminho tem suas chaves.', 'Um `echo` em cada caminho.'],
      espera: 'Esgotado',
      testes: [[R`/if\s*\(\s*\$estoque/.test(codigo) && /else/.test(codigo)`, 'Usar if e else', 'Escreva os dois caminhos: `if (...) { ... } else { ... }`.'], [R`/Dispon[ií]vel/.test(codigo)`, 'Prever o caso disponível', 'Falta o caminho que mostra `Disponível`.']],
    },
    {
      id: 'php-4', tipo: 'escrever', titulo: 'Um item de cada vez',
      explica: [
        'Uma lista em PHP se chama **array** e usa colchetes. Para passar por todos os itens, existe o `foreach`.',
        'Leia `foreach ($frutas as $fruta)` como "para cada fruta da lista de frutas".',
      ],
      exemplo: { codigo: R`<?php
$frutas = ["caju", "manga"];
foreach ($frutas as $fruta) {
  echo "- $fruta\n";
}`, sai: '- caju\n- manga' },
      tarefa: 'Com a lista `$dias`, mostre uma linha para cada dia, no formato `Aula na segunda`.',
      inicio: '<?php\n$dias = ["segunda", "quarta", "sexta"];\n',
      resposta: R`<?php
$dias = ["segunda", "quarta", "sexta"];
foreach ($dias as $dia) {
  echo "Aula na $dia\n";
}`,
      porque: ['A cada volta, `$dia` recebe o próximo item da lista.', 'O `\\n` no fim pula de linha. Sem ele, tudo sairia grudado.'],
      dicas: ['`foreach ($dias as $dia) { ... }`', 'Dentro, um `echo` com aspas duplas.', 'Termine o texto com `\\n`.'],
      espera: 'Aula na segunda\nAula na quarta\nAula na sexta',
      testes: [[R`/foreach|for\s*\(/.test(codigo)`, 'Usar um laço', 'Use `foreach` em vez de repetir três vezes o `echo`.']],
    },
    {
      id: 'php-5', tipo: 'escrever', titulo: 'Etiquetas no array',
      explica: [
        'Um array também pode ter nomes no lugar dos números. A seta `=>` liga cada chave ao seu valor.',
        'Para ler, use a chave entre colchetes: `$perfil["nome"]`. É assim que chegam os dados de um formulário.',
      ],
      exemplo: { codigo: R`<?php
$perfil = ["nome" => "Davi", "pontos" => 40];
echo $perfil["nome"] . " tem " . $perfil["pontos"];`, sai: 'Davi tem 40' },
      tarefa: 'Crie `$filme` com as chaves `titulo` (`"Cidade Invisível"`) e `ano` (`2021`). Mostre `Cidade Invisível (2021)`.',
      inicio: '<?php\n',
      resposta: R`<?php
$filme = ["titulo" => "Cidade Invisível", "ano" => 2021];
echo $filme["titulo"] . " (" . $filme["ano"] . ")";`,
      porque: ['As chaves são textos, então vão entre aspas, tanto na criação quanto na leitura.', 'Os parênteses da frase também são texto, colados com pontos.'],
      dicas: ['O formato é `["chave" => valor, "chave" => valor]`.', 'Leia com `$filme["titulo"]`.', 'Cole os parênteses: `" (" . $filme["ano"] . ")"`.'],
      espera: 'Cidade Invisível (2021)',
      testes: [[R`/=>/.test(codigo)`, 'Usar chaves com =>', 'Ligue cada chave ao valor com `=>`.'], [R`/\$filme\s*\[/.test(codigo)`, 'Ler pelas chaves', 'Leia os valores com `$filme["titulo"]` e `$filme["ano"]`.']],
    },
    {
      id: 'php-6', tipo: 'adivinhar', titulo: 'Dentro e fora da função',
      explica: ['Uma função em PHP tem o seu próprio mundo: ela só conhece as variáveis que recebe entre os parênteses ou que cria lá dentro.', 'O resultado sai por `return`.'],
      exemplo: { codigo: R`<?php
function dobro($n) {
  return $n * 2;
}
echo dobro(8);`, sai: '16' },
      tarefa: 'O que aparece na tela?',
      codigo: R`<?php
$x = 1;
function mudar($x) {
  $x = $x + 10;
  return $x;
}
mudar($x);
echo $x;`,
      resposta: '1', opcoes: ['1', '10', '11', 'Nada'],
      erros: { 11: 'A função devolveu 11, mas ninguém guardou esse valor.', 10: 'A função soma 10 ao que recebe. E esse `$x` é só dela.', Nada: 'A última linha mostra `$x`. Qual é o valor dele fora da função?' },
      porque: ['O `$x` da função é uma cópia. Mudar a cópia não muda o original.', 'Para aproveitar o resultado, seria preciso guardar: `$x = mudar($x);`.'],
      dicas: ['São dois `$x` diferentes: o de fora e o de dentro.', 'Alguém guardou o que a função devolveu?', 'O `$x` de fora nunca foi trocado.'],
      testes: [],
    },
    {
      id: 'php-7', tipo: 'escrever', titulo: 'Desafio: monte a página', prova: true,
      explica: ['Agora o uso mais comum do PHP: montar HTML a partir de dados. Um site de loja faz isso com milhares de produtos.', 'O HTML é só um texto para o PHP. Você junta as marcas e os valores.'],
      exemplo: { codigo: R`<?php
$cores = ["azul", "verde"];
echo "<p>";
foreach ($cores as $cor) echo "[$cor]";
echo "</p>";`, sai: '<p>[azul][verde]</p>' },
      tarefa: 'Com a lista `$menu`, monte `<ul>`, depois um `<li>` para cada item e feche com `</ul>`. Tudo na mesma linha.',
      inicio: '<?php\n$menu = ["Início", "Fotos", "Contato"];\n',
      resposta: R`<?php
$menu = ["Início", "Fotos", "Contato"];
echo "<ul>";
foreach ($menu as $item) {
  echo "<li>$item</li>";
}
echo "</ul>";`,
      porque: ['O `<ul>` abre antes do laço e fecha depois. Só o `<li>` se repete.', 'Acrescente um item em `$menu` e a página cresce sozinha, sem mexer no HTML.'],
      dicas: ['São três partes: abrir a lista, repetir os itens e fechar a lista.', 'Dentro do `foreach`: `echo "<li>$item</li>";`.', 'Não use `\\n`: o pedido é uma linha só.'],
      espera: '<ul><li>Início</li><li>Fotos</li><li>Contato</li></ul>',
      testes: [[R`/foreach|for\s*\(/.test(codigo)`, 'Repetir com um laço', 'Use `foreach` para criar os `<li>`.']],
    },
  ],
});
