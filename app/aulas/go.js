TRILHAS.push({
  lang: 'go', nome: 'Go', nivel: 'Depois da primeira linguagem',
  resumo: 'Enxuta e rápida. Feita no Google para servidores que atendem muita gente ao mesmo tempo.',
  aulas: [
    {
      id: 'go-1', tipo: 'escrever', titulo: 'Tudo começa no main',
      explica: [
        'Todo programa em Go tem a mesma moldura: `package main`, os pacotes que ele usa em `import` e a função `main`, por onde tudo começa.',
        'O pacote `fmt` cuida de mostrar coisas na tela. `fmt.Println` escreve e pula de linha.',
        'O sinal `:=` cria uma variável e descobre o tipo sozinho.',
      ],
      exemplo: { codigo: R`package main

import "fmt"

func main() {
	rio := "São Francisco"
	fmt.Println("O rio é o", rio)
}`, sai: 'O rio é o São Francisco' },
      tarefa: 'Dentro do `main`, crie `ave` com `"arara"` e mostre `Vi uma arara`.',
      inicio: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t\n}\n',
      resposta: R`package main

import "fmt"

func main() {
	ave := "arara"
	fmt.Println("Vi uma", ave)
}`,
      porque: ['`Println` coloca o espaço entre os pedaços separados por vírgula.', 'Em Go, o que vem de um pacote começa com maiúscula. Por isso é `Println`, com P grande.'],
      dicas: ['Crie com `ave := "arara"`.', 'Escreva entre as chaves do `main`.', '`fmt.Println("Vi uma", ave)`'],
      espera: 'Vi uma arara',
      testes: [[R`/ave\s*(:=|string)/.test(codigo)`, 'Criar a variável ave', 'Falta `ave := "arara"`.']],
    },
    {
      id: 'go-2', tipo: 'consertar', titulo: 'Nada pode sobrar',
      explica: ['O Go é exigente com a arrumação: uma variável criada e nunca usada é um **erro**, e o programa nem começa.', 'Parece chato, mas evita um engano comum: calcular algo e esquecer de aproveitar.'],
      exemplo: { codigo: R`package main

import "fmt"

func main() {
	preco := 12
	fmt.Println("Custa", preco)
}`, sai: 'Custa 12' },
      tarefa: 'O programa calcula o `troco` e não mostra. Rode, leia o aviso e faça aparecer `Troco: 8`.',
      inicio: R`package main

import "fmt"

func main() {
	pago := 20
	preco := 12
	troco := pago - preco
	fmt.Println("Obrigado!")
}
`,
      resposta: R`package main

import "fmt"

func main() {
	pago := 20
	preco := 12
	troco := pago - preco
	fmt.Println("Troco:", troco)
}`,
      porque: ['O compilador percebeu que `troco` não servia para nada. Era justamente o que faltava mostrar.', 'O mesmo vale para `import`: pacote que não é usado também é erro.'],
      dicas: ['Qual variável ninguém usa?', 'Troque o "Obrigado!" pela informação que falta.', '`fmt.Println("Troco:", troco)`'],
      espera: 'Troco: 8',
      testes: [[R`/Println\([^)]*troco/.test(codigo)`, 'Mostrar a variável troco', 'Mostre `troco`, sem escrever o 8 na mão.']],
    },
    {
      id: 'go-3', tipo: 'escrever', titulo: 'Um laço para tudo',
      explica: ['Go tem uma palavra só para repetir: `for`. Não existe `while`.', 'A forma mais comum tem três partes: onde começa, até quando continua e o que muda. `i++` soma 1. Não há parênteses em volta.'],
      exemplo: { codigo: R`package main

import "fmt"

func main() {
	for i := 1; i <= 3; i++ {
		fmt.Println("volta", i)
	}
}`, sai: 'volta 1\nvolta 2\nvolta 3' },
      tarefa: 'Mostre uma contagem regressiva de `3` até `1`, um número por linha, e depois `Já!`.',
      inicio: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t\n}\n',
      resposta: R`package main

import "fmt"

func main() {
	for i := 3; i >= 1; i-- {
		fmt.Println(i)
	}
	fmt.Println("Já!")
}`,
      porque: ['Para descer, comece no maior, continue enquanto for pelo menos 1 e use `i--`.', 'O `Já!` fica depois da chave que fecha o laço, então aparece uma vez só.'],
      dicas: ['Comece com `i := 3`.', 'A condição é `i >= 1`, e o passo é `i--`.', 'O último `Println` vai fora do laço.'],
      espera: '3\n2\n1\nJá!',
      testes: [[R`/for\s/.test(codigo) && !/Print\w*\(\s*"?(3\s*(\\n|,)\s*)?2\s*["),\\]/.test(codigo)`, 'Contar com for', 'Faça a contagem com um `for` e mostre a variável dele, sem escrever os números.']],
    },
    {
      id: 'go-4', tipo: 'escrever', titulo: 'Funções que devolvem',
      explica: ['Em Go, o tipo vem **depois** do nome: `n int` é um número inteiro chamado `n`. O tipo do resultado fica depois dos parênteses.', 'As funções são escritas fora do `main`, antes ou depois dele.'],
      exemplo: { codigo: R`package main

import "fmt"

func dobro(n int) int {
	return n * 2
}

func main() {
	fmt.Println(dobro(7))
}`, sai: '14' },
      tarefa: 'Escreva `area`, que recebe `largura` e `altura` (inteiros) e devolve a multiplicação. Mostre `area(4, 6)`.',
      inicio: 'package main\n\nimport "fmt"\n\n// escreva a função area aqui\n\nfunc main() {\n\t\n}\n',
      resposta: R`package main

import "fmt"

func area(largura, altura int) int {
	return largura * altura
}

func main() {
	fmt.Println(area(4, 6))
}`,
      porque: ['Quando dois valores têm o mesmo tipo, basta escrever o tipo uma vez, no fim.', 'Escrever `largura int, altura int` também está certo.'],
      dicas: ['Comece com `func area(largura, altura int) int {`.', 'Devolva com `return largura * altura`.', 'No `main`: `fmt.Println(area(4, 6))`.'],
      espera: '24',
      testes: [[R`/func\s+area\s*\([^)]+\)\s*int/.test(codigo)`, 'Função area que devolve int', 'O começo é `func area(largura, altura int) int`.'], [R`/area\(\s*4\s*,\s*6\s*\)/.test(codigo)`, 'Chamar area(4, 6)', 'No `main`, mostre `area(4, 6)`.']],
    },
    {
      id: 'go-5', tipo: 'escrever', titulo: 'Fatias e range',
      explica: ['A lista do Go se chama **slice**, que quer dizer fatia. `[]string{"a", "b"}` cria uma fatia de textos.', '`range` entrega dois valores em cada volta: a posição e o item. Se você não quer a posição, coloque `_` no lugar dela.'],
      exemplo: { codigo: R`package main

import "fmt"

func main() {
	cores := []string{"azul", "rosa"}
	cores = append(cores, "ouro")
	for i, cor := range cores {
		fmt.Println(i, cor)
	}
}`, sai: '0 azul\n1 rosa\n2 ouro' },
      tarefa: 'Crie `notas`, uma fatia de inteiros com `7`, `8` e `9`. Some todas com `range` e mostre `Soma: 24`.',
      inicio: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t\n}\n',
      resposta: R`package main

import "fmt"

func main() {
	notas := []int{7, 8, 9}
	soma := 0
	for _, n := range notas {
		soma += n
	}
	fmt.Println("Soma:", soma)
}`,
      porque: ['O `_` é o jeito de dizer "recebi, mas não preciso". Sem ele, a posição sobraria e daria erro.', '`soma += n` é o mesmo que `soma = soma + n`.'],
      dicas: ['Crie com `notas := []int{7, 8, 9}`.', 'Comece `soma := 0` antes do laço.', '`for _, n := range notas { soma += n }`'],
      espera: 'Soma: 24',
      testes: [[R`/\[\]int\s*\{/.test(codigo)`, 'Criar a fatia de inteiros', 'Use `[]int{7, 8, 9}`.'], [R`/range\s+notas/.test(codigo)`, 'Percorrer com range', 'Use `for _, n := range notas`.']],
    },
    {
      id: 'go-6', tipo: 'escrever', titulo: 'Seu próprio tipo',
      explica: ['Com `struct`, você junta várias informações em um tipo novo. É a ficha de alguma coisa.', 'Os campos são lidos com ponto: `p.Nome`.'],
      exemplo: { codigo: R`package main

import "fmt"

type Praia struct {
	Nome string
	Km   int
}

func main() {
	p := Praia{Nome: "Jericoacoara", Km: 8}
	fmt.Println(p.Nome, "fica a", p.Km, "km")
}`, sai: 'Jericoacoara fica a 8 km' },
      tarefa: 'Crie o tipo `Carro` com `Modelo` (texto) e `Portas` (inteiro). Faça um com `"Fusca"` e `2`, e mostre `Fusca tem 2 portas`.',
      inicio: 'package main\n\nimport "fmt"\n\n// type Carro struct { ... }\n\nfunc main() {\n\t\n}\n',
      resposta: R`package main

import "fmt"

type Carro struct {
	Modelo string
	Portas int
}

func main() {
	c := Carro{Modelo: "Fusca", Portas: 2}
	fmt.Println(c.Modelo, "tem", c.Portas, "portas")
}`,
      porque: ['O `struct` é o molde. `Carro{...}` cria uma ficha preenchida a partir dele.', 'No molde, não há vírgulas entre os campos. Na hora de preencher, há.'],
      dicas: ['O molde fica fora do `main`.', 'Preencha com `Carro{Modelo: "Fusca", Portas: 2}`.', 'Mostre com `c.Modelo` e `c.Portas`.'],
      espera: 'Fusca tem 2 portas',
      testes: [[R`/type\s+Carro\s+struct/.test(codigo)`, 'Criar o tipo Carro', 'Falta `type Carro struct { ... }`.'], [R`/\.Modelo/.test(codigo) && /\.Portas/.test(codigo)`, 'Ler os campos com ponto', 'Mostre os valores lendo os campos.']],
    },
    {
      id: 'go-7', tipo: 'escrever', titulo: 'Desafio: duas tarefas ao mesmo tempo', prova: true,
      explica: [
        'Esta é a marca do Go. A palavra `go` antes de uma chamada faz a função rodar **em paralelo**, sem parar o resto.',
        'Para receber o resultado, usa-se um **canal**, criado com `make(chan int)`. `c <- 5` coloca um valor no canal, e `<-c` espera e retira.',
      ],
      exemplo: { codigo: R`package main

import "fmt"

func avisar(c chan string) {
	c <- "café pronto"
}

func main() {
	c := make(chan string)
	go avisar(c)
	fmt.Println(<-c)
}`, sai: 'café pronto' },
      tarefa: 'Escreva `quadrado`, que recebe um inteiro `n` e um canal `c chan int`, e coloca `n * n` no canal. Rode `quadrado(3, c)` e `quadrado(4, c)` com `go`, retire os dois valores e mostre `Soma: 25`.',
      inicio: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tc := make(chan int)\n\t\n}\n',
      resposta: R`package main

import "fmt"

func quadrado(n int, c chan int) {
	c <- n * n
}

func main() {
	c := make(chan int)
	go quadrado(3, c)
	go quadrado(4, c)
	soma := <-c + <-c
	fmt.Println("Soma:", soma)
}`,
      porque: ['Não importa qual termina primeiro: 9 + 16 e 16 + 9 dão 25. Pensar nisso é o segredo de programar em paralelo.', 'Um servidor em Go faz isso com milhares de visitas de uma vez.'],
      dicas: ['A função é `func quadrado(n int, c chan int) { c <- n * n }`.', 'Chame com `go quadrado(3, c)` e `go quadrado(4, c)`.', 'Cada `<-c` retira um valor: `soma := <-c + <-c`.'],
      espera: 'Soma: 25',
      testes: [[R`(codigo.match(/go\s+quadrado\(/g) || []).length === 2`, 'Duas chamadas com go', 'Coloque `go` antes de cada chamada de `quadrado`.'], [R`/chan\s+int/.test(codigo) && /<-\s*c/.test(codigo)`, 'Usar o canal', 'Coloque com `c <-` e retire com `<-c`.']],
    },
  ],
});
