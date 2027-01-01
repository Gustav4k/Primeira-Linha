# Primeira Linha

[![CI](https://github.com/Gustav4k/Primeira-Linha/actions/workflows/ci.yml/badge.svg)](https://github.com/Gustav4k/Primeira-Linha/actions/workflows/ci.yml)
[![Versão](https://img.shields.io/github/v/release/Gustav4k/Primeira-Linha?label=vers%C3%A3o)](https://github.com/Gustav4k/Primeira-Linha/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/Gustav4k/Primeira-Linha/total)](https://github.com/Gustav4k/Primeira-Linha/releases)

App para Windows que ensina a programar do zero, em português. Você lê um pouco, escreve, erra à vontade e vê na hora o que faltou.

![Trechos dos vídeos do Primeira Linha](docs/primeira-linha.gif)

| Aula | Erro explicado |
|---|---|
| ![Uma aula de JavaScript resolvida](docs/aula.png) | ![Um erro de Python explicado em português](docs/erro.png) |
| **Ajustes** | **Atualização** |
| ![Tela de ajustes com o tema Uva](docs/ajustes.png) | ![Aviso de versão nova com o que mudou](docs/atualizacao.png) |

## O que tem

- **12 linguagens e 95 aulas:** JavaScript, Python, HTML, CSS, TypeScript, SQL, Java, C, C++, C#, PHP e Go. O código roda no seu computador, sem conta e sem internet.
- **12 vídeos narrados**, de 2 min 48 s a 3 min 42 s, com legendas e capítulos: de onde a linguagem veio, para que serve e como é a cara dela.
- **Feito para quem nunca programou:** cada exercício mostra o resultado que precisa aparecer e um código parecido, com cada linha explicada. Não é a resposta: os nomes e os valores são outros.
- **Ajuda em cada passo:** dicas, uma de cada vez, explicação de cada palavra do seu código e erros traduzidos, com a linha. A resposta comentada só aparece se você confirmar.
- **Rascunho** para escrever o que quiser nas 12 linguagens, e **dicionário** com as palavras de cada uma.
- **Ajustes para quase tudo:** 7 temas, cor de destaque, letras, cantos, tamanho, animações, fundo, sons e editor.
- **Atualizações:** o app avisa quando sai uma versão, mostra o que há de novo e pergunta se você quer baixar. Também dá para procurar na hora, em Ajustes.

## Instalar

Baixe o `Primeira-Linha-Setup-x.y.z.exe` na página de [Releases](https://github.com/Gustav4k/Primeira-Linha/releases/latest) e execute. Precisa de Windows 10 ou 11 de 64 bits.

O instalador **não é assinado**, então o Windows avisa na primeira vez: clique em **Mais informações** e em **Executar assim mesmo**. O SHA-256 de cada versão está na página dela.

Os vídeos não vêm no instalador: cada um é baixado quando você toca, uma vez só, e depois funciona sem internet.

## Privacidade

O progresso, o rascunho e os ajustes ficam só no seu computador. Não há conta nem telemetria.

| Quando o app usa a internet | Endereço | O que vai |
|---|---|---|
| Procurar atualizações (a cada minuto; dá para desligar) | raw.githubusercontent.com | nada além do pedido |
| Baixar uma atualização ou um vídeo, quando você pede | github.com | nada além do pedido |

Os programas em C# rodam com as permissões do seu usuário; os das outras linguagens ficam isolados dentro do app. Detalhes no [SECURITY](SECURITY.md).

## Rodar a partir do código

```powershell
npm install
npm run motores
npm start
```

`npm run motores` copia do npm o que faz cada linguagem funcionar (uns 200 MB).

| Comando | O que faz |
|---|---|
| `npm test` | resolve as 95 aulas dentro do app (precisa de Python e `pip install playwright`) |
| `npm run uitest` | percorre as telas como uma pessoa faria |
| `npm run dist` | gera o instalador em `dist/` |
| `npm run lancar` | publica a versão do `package.json` com as novidades do `CHANGELOG.md` |

Os vídeos também são código: [`videos/roteiros`](videos/roteiros) tem o texto e as cenas, [`videos/motor`](videos/motor) desenha cada quadro e [`videos/som.py`](videos/som.py) toca a trilha.

## Licença

© 2026 Gustav4k. Todos os direitos reservados. Os motores das linguagens, as fontes e os instrumentos são de outros autores: veja [LICENCAS-DE-TERCEIROS](LICENCAS-DE-TERCEIROS.md). O que mudou em cada versão está no [CHANGELOG](CHANGELOG.md).
