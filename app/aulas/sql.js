var LOJA = R`CREATE TABLE discos (id INTEGER PRIMARY KEY, titulo TEXT, artista TEXT, ano INTEGER, preco INTEGER);
INSERT INTO discos VALUES
(1,'Clube da Esquina','Milton Nascimento',1972,90),
(2,'Elis & Tom','Elis Regina',1974,120),
(3,'Construção','Chico Buarque',1971,80),
(4,'Transa','Caetano Veloso',1972,110),
(5,'Falso Brilhante','Elis Regina',1976,70);`;
var VENDAS = LOJA + R`
CREATE TABLE vendas (id INTEGER PRIMARY KEY, disco_id INTEGER, cliente TEXT, quantidade INTEGER);
INSERT INTO vendas VALUES (1,2,'Lia',1),(2,1,'Téo',2),(3,2,'Nina',3),(4,5,'Lia',1);`;
TRILHAS.push({
  lang: 'sql', nome: 'SQL', nivel: 'Dá para começar por aqui',
  resumo: 'Perguntas para tabelas. É assim que apps e sites encontram seus dados.',
  aulas: [
    {
      id: 'sql-1', tipo: 'escrever', titulo: 'Pergunte à tabela', banco: LOJA,
      explica: [
        'Um banco de dados guarda informação em **tabelas**, com linhas e colunas, como uma planilha. O SQL é a língua usada para fazer perguntas a elas.',
        'A pergunta mais simples tem duas partes: `SELECT` diz quais colunas você quer ver, e `FROM` diz de qual tabela.',
        'A tabela desta aula se chama `discos` e aparece acima do editor.',
      ],
      exemplo: { codigo: R`SELECT titulo, ano FROM discos;`, sai: 'Clube da Esquina | 1972\nElis & Tom | 1974\nConstrução | 1971\nTransa | 1972\nFalso Brilhante | 1976' },
      tarefa: 'Mostre o `titulo` e o `preco` de todos os discos, nessa ordem.',
      inicio: '-- comentário em SQL começa com dois traços\n',
      resposta: R`SELECT titulo, preco FROM discos;`,
      porque: ['As colunas saem na ordem em que você pede.', 'Escrever `SELECT` em maiúsculas é só costume. Ele ajuda a separar as palavras do SQL dos nomes da sua tabela.'],
      dicas: ['Comece com `SELECT`.', 'Separe as colunas com vírgula: `titulo, preco`.', 'Termine com `FROM discos;`.'],
      testes: [
        ['tabelas.length === 1 && tabelas[0].colunas.join() === "titulo,preco"', 'Trazer titulo e preco, nessa ordem', 'As colunas pedidas são `titulo, preco`, separadas por vírgula.'],
        ['tabelas[0].linhas.length === 5', 'Trazer os 5 discos', 'Não use filtro nesta pergunta: ela quer todos.'],
      ],
    },
    {
      id: 'sql-2', tipo: 'escrever', titulo: 'Só o que interessa', banco: LOJA,
      explica: [
        'Para filtrar, acrescente `WHERE` e uma condição. Só passam as linhas em que ela é verdadeira.',
        'Os sinais são os de sempre: `<`, `>`, `<=`, `>=` e `=`. Texto vai entre aspas **simples**.',
      ],
      exemplo: { codigo: R`SELECT titulo FROM discos WHERE artista = 'Elis Regina';`, sai: 'Elis & Tom\nFalso Brilhante' },
      tarefa: 'Mostre o `titulo` dos discos que custam menos de `100`.',
      inicio: 'SELECT titulo FROM discos\n',
      resposta: R`SELECT titulo FROM discos
WHERE preco < 100;`,
      porque: ['O banco olha linha por linha e guarda só aquelas em que `preco < 100` é verdade.', 'Repare que `preco` nem precisa aparecer no `SELECT` para ser usado no filtro.'],
      dicas: ['Acrescente uma linha com `WHERE`.', 'A coluna é `preco`, e o sinal de menor é `<`.', '`WHERE preco < 100;`'],
      testes: [
        ['/where/i.test(codigo)', 'Usar WHERE', 'Falta o `WHERE` com a condição.'],
        ['saida.slice().sort().join() === "Clube da Esquina,Construção,Falso Brilhante"', 'Trazer só os discos abaixo de 100', 'Confira o sinal e o número. São três discos.'],
      ],
    },
    {
      id: 'sql-3', tipo: 'escrever', titulo: 'Coloque em ordem', banco: LOJA,
      explica: [
        'Sem pedir, o banco não promete ordem nenhuma. `ORDER BY` organiza por uma coluna, do menor para o maior.',
        'Para inverter, escreva `DESC` depois da coluna. Para pegar só os primeiros, termine com `LIMIT` e a quantidade.',
      ],
      exemplo: { codigo: R`SELECT titulo, ano FROM discos ORDER BY ano LIMIT 2;`, sai: 'Construção | 1971\nClube da Esquina | 1972' },
      tarefa: 'Mostre o `titulo` e o `preco` dos **2 discos mais caros**, começando pelo mais caro.',
      inicio: '',
      resposta: R`SELECT titulo, preco FROM discos
ORDER BY preco DESC
LIMIT 2;`,
      porque: ['`DESC` vem de "descendente": do maior para o menor.', 'O `LIMIT` corta depois de organizar. Por isso sobram exatamente os dois mais caros.'],
      dicas: ['Primeiro organize: `ORDER BY preco`.', 'Do maior para o menor: acrescente `DESC`.', 'No fim: `LIMIT 2;`.'],
      testes: [
        ['/order\\s+by\\s+preco\\s+desc/i.test(codigo)', 'Organizar do mais caro ao mais barato', 'Use `ORDER BY preco DESC`.'],
        ['saida.join() === "Elis & Tom | 120,Transa | 110"', 'Ficar só com os 2 primeiros', 'O resultado deve ter Elis & Tom e depois Transa. Confira o `LIMIT 2`.'],
      ],
    },
    {
      id: 'sql-4', tipo: 'escrever', titulo: 'Guarde e corrija', banco: LOJA,
      explica: [
        '`INSERT INTO` coloca uma linha nova. Você diz as colunas e depois os valores, na mesma ordem.',
        '`UPDATE` muda linhas que já existem. O `WHERE` diz quais. **Sem o WHERE, ele muda todas.** Esse é um dos sustos mais famosos da área.',
      ],
      exemplo: { codigo: R`INSERT INTO discos (titulo, artista, ano, preco) VALUES ('Acabou Chorare', 'Novos Baianos', 1972, 95);
UPDATE discos SET preco = 85 WHERE titulo = 'Construção';
SELECT titulo, preco FROM discos WHERE preco IN (85, 95);`, sai: 'Construção | 85\nAcabou Chorare | 95' },
      tarefa: 'Mude o preço de `Transa` para `100`, sem mexer nos outros. Depois mostre `titulo` e `preco` de todos.',
      inicio: '',
      resposta: R`UPDATE discos SET preco = 100
WHERE titulo = 'Transa';
SELECT titulo, preco FROM discos;`,
      porque: ['`SET` diz o que muda, e `WHERE` diz onde.', 'Um bom hábito: antes do `UPDATE`, rode um `SELECT` com o mesmo `WHERE` para ver o que será mudado.'],
      dicas: ['Comece com `UPDATE discos SET preco = 100`.', 'Diga qual disco: `WHERE titulo = \'Transa\'`.', 'Depois do `;`, faça o `SELECT`.'],
      testes: [
        ['consulta("SELECT preco FROM discos WHERE titulo = \'Transa\'")[0][0] === 100', 'Transa custando 100', 'O preço de Transa ainda não é 100.'],
        ['consulta("SELECT count(*) FROM discos WHERE preco = 100")[0][0] === 1 && consulta("SELECT sum(preco) FROM discos")[0][0] === 460', 'Os outros sem mudança', 'Outros discos também mudaram. Falta o `WHERE` no `UPDATE`.'],
        ['tabelas.length > 0', 'Mostrar o resultado', 'Termine com um `SELECT`.'],
      ],
    },
    {
      id: 'sql-5', tipo: 'escrever', titulo: 'Conte e some', banco: LOJA,
      explica: [
        'O banco também faz contas. `COUNT(*)` conta linhas, `SUM(preco)` soma e `AVG(preco)` calcula a média.',
        'Com `GROUP BY artista`, a conta é feita separada para cada artista. Com `AS`, você dá um nome à coluna do resultado.',
      ],
      exemplo: { codigo: R`SELECT ano, COUNT(*) AS quantos FROM discos GROUP BY ano;`, sai: '1971 | 1\n1972 | 2\n1974 | 1\n1976 | 1' },
      tarefa: 'Mostre cada `artista` e **quantos discos** ele tem na loja.',
      inicio: '',
      resposta: R`SELECT artista, COUNT(*) AS discos
FROM discos
GROUP BY artista;`,
      porque: ['O `GROUP BY` junta as linhas iguais em um montinho, e o `COUNT(*)` conta cada montinho.', 'A coluna do `GROUP BY` quase sempre aparece também no `SELECT`. Sem ela, você não saberia de quem é cada número.'],
      dicas: ['No `SELECT`, peça `artista` e `COUNT(*)`.', 'Falta juntar por artista: `GROUP BY artista`.', '`SELECT artista, COUNT(*) FROM discos GROUP BY artista;`'],
      testes: [
        ['/group\\s+by/i.test(codigo)', 'Juntar com GROUP BY', 'Use `GROUP BY artista`.'],
        ['tabelas[0].linhas.length === 4 && tabelas[0].linhas.some(l => l.includes("Elis Regina") && l.includes(2))', 'Elis Regina com 2 discos', 'O resultado precisa ter o artista e a contagem, em 4 linhas.'],
      ],
    },
    {
      id: 'sql-6', tipo: 'escrever', titulo: 'Junte duas tabelas', banco: VENDAS,
      explica: [
        'A tabela `vendas` não repete o nome do disco: ela guarda só o número dele, em `disco_id`. Assim, se o título mudar, muda em um lugar só.',
        'Para ver tudo junto, use `JOIN` e diga onde os números se encontram: `ON vendas.disco_id = discos.id`.',
      ],
      exemplo: { codigo: R`SELECT vendas.cliente, discos.artista
FROM vendas
JOIN discos ON vendas.disco_id = discos.id
WHERE vendas.id = 1;`, sai: 'Lia | Elis Regina' },
      tarefa: 'Mostre o `cliente` e o `titulo` do disco de **cada venda**.',
      inicio: R`SELECT vendas.cliente, discos.titulo
FROM vendas
`,
      resposta: R`SELECT vendas.cliente, discos.titulo
FROM vendas
JOIN discos ON vendas.disco_id = discos.id;`,
      porque: ['Para cada venda, o banco procura o disco com o mesmo número e cola as duas linhas.', 'O nome da tabela antes do ponto tira a dúvida quando as duas têm uma coluna igual, como `id`.'],
      dicas: ['Acrescente `JOIN discos`.', 'Diga onde elas se encontram: `ON vendas.disco_id = discos.id`.', 'Não precisa de `WHERE`: queremos todas as vendas.'],
      testes: [
        ['/join/i.test(codigo)', 'Usar JOIN', 'Falta o `JOIN discos ON ...`.'],
        ['tabelas[0].linhas.length === 4 && saida.includes("Téo | Clube da Esquina") && saida.includes("Lia | Falso Brilhante")', 'As 4 vendas com o disco certo', 'São 4 linhas. Se vieram muitas mais, confira a condição depois do `ON`.'],
      ],
    },
    {
      id: 'sql-7', tipo: 'escrever', titulo: 'Desafio: o campeão de vendas', banco: VENDAS, prova: true,
      explica: ['Uma pergunta de verdade costuma juntar várias peças: unir tabelas, agrupar, somar e organizar.', 'A ordem de escrita é sempre esta: `SELECT`, `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `ORDER BY`, `LIMIT`.'],
      exemplo: { codigo: R`SELECT cliente, SUM(quantidade) AS total
FROM vendas
GROUP BY cliente
ORDER BY total DESC;`, sai: 'Nina | 3\nTéo | 2\nLia | 2' },
      tarefa: 'Mostre o `titulo` e o total de cópias vendidas do disco **mais vendido** da loja. Só ele.',
      inicio: '',
      resposta: R`SELECT discos.titulo, SUM(vendas.quantidade) AS total
FROM vendas
JOIN discos ON vendas.disco_id = discos.id
GROUP BY discos.titulo
ORDER BY total DESC
LIMIT 1;`,
      porque: ['`SUM(quantidade)` soma as cópias. `COUNT(*)` contaria só o número de vendas, que é outra pergunta.', 'Essa mesma estrutura responde "qual produto vende mais?" em qualquer loja do mundo.'],
      dicas: ['Junte as duas tabelas, como na aula passada.', 'Some com `SUM(vendas.quantidade)` e agrupe por `discos.titulo`.', 'Organize do maior para o menor e use `LIMIT 1`.'],
      testes: [
        ['tabelas[0].linhas.length === 1', 'Uma linha só', 'Use `LIMIT 1` para ficar só com o primeiro.'],
        ['saida[0] === "Elis & Tom | 4"', 'O disco certo, com o total certo', 'Lia comprou 1 e Nina comprou 3. Some `quantidade`.'],
      ],
    },
  ],
});
