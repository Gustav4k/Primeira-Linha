# Segurança

## Como avisar de uma falha

Não abra uma issue pública. Use o aviso privado do GitHub: na aba **Security** deste repositório, **Report a vulnerability**. Diga a versão, o que acontece e como reproduzir. É um projeto de uma pessoa só: a resposta não tem prazo garantido, mas falhas de segurança vêm antes das funções novas.

## Versões com correção

Só a release mais recente. O app avisa quando há uma nova.

## Onde o código que você escreve roda

- **JavaScript, TypeScript, Python, SQL, Java, C, C++, PHP e Go** rodam dentro do navegador do app, sem acesso aos seus arquivos e com tempo limitado.
- **HTML e CSS** aparecem em um quadro isolado, sem internet e sem contato com o resto do app.
- **C# é a exceção:** o app usa o compilador que já vem no Windows e abre um programa de verdade, com as permissões do seu usuário, em uma pasta temporária e com limite de 5 segundos. Só rode C# que você escreveu ou entende.

## Dados

O progresso, o rascunho e os ajustes ficam só no seu computador. O app não tem conta, não tem telemetria e só fala com o GitHub, para procurar atualizações e baixar vídeos.

## Limites conhecidos

- **O instalador não é assinado.** O SmartScreen avisa na primeira vez; confira o SHA-256 publicado em cada release.
- **O atualizador confere o SHA-256 publicado neste repositório, não uma assinatura própria.** Quem invadisse a conta do repositório poderia publicar uma versão falsa.
