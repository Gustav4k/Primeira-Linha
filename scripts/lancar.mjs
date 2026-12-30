// Lança a versão do package.json: confere, gera o instalador, publica a release e só então o latest.json, que é o que faz o app avisar.
// Uso: npm run lancar            (as novidades vêm da seção da versão no CHANGELOG.md)
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, statSync, rmSync } from 'node:fs';
const REPO = 'Gustav4k/Primeira-Linha', sh = (c, a) => execFileSync(c, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8 }).trim(), para = m => { console.error(m); process.exit(1); };
const { version } = JSON.parse(readFileSync('package.json', 'utf8')), tag = 'v' + version;
const secao = readFileSync('CHANGELOG.md', 'utf8').split(/^## /m).find(s => s.startsWith(version + ' (')) || para(`Falta a seção ${version} no CHANGELOG.md.`);
const itens = t => (secao.split(/^### /m).find(s => s.startsWith(t)) || '').split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2).trim());
const novidades = itens('Novo'), correcoes = itens('Corrigido'), data = /\((\d{4}-\d\d-\d\d)\)/.exec(secao)[1];
if (!novidades.length && !correcoes.length) para('A versão precisa de itens em "### Novo" ou "### Corrigido".');
if (sh('git', ['status', '--porcelain'])) para('Há mudanças sem commit.');
const sha = sh('git', ['rev-parse', 'HEAD']); sh('git', ['fetch', 'origin']); if (sh('git', ['rev-parse', 'origin/main']) !== sha) para('Envie o main antes de lançar.');
const ci = JSON.parse(sh('gh', ['run', 'list', '-R', REPO, '-w', 'CI', '-b', 'main', '-L', '1', '--json', 'conclusion']))[0]; if (ci?.conclusion !== 'success') para('O CI ainda não está verde.');
if (JSON.parse(sh('gh', ['release', 'list', '-R', REPO, '--json', 'tagName'])).some(r => r.tagName === tag)) para(tag + ' já foi lançada: aumente a versão no package.json.');

rmSync('dist', { recursive: true, force: true });
execFileSync('npm', ['run', 'dist'], { stdio: 'inherit', shell: true });
const nome = `Primeira-Linha-Setup-${version}.exe`, exe = 'dist/' + nome, sha256 = createHash('sha256').update(readFileSync(exe)).digest('hex'), tamanho = statSync(exe).size;
const bloco = (t, l) => l.length ? `## ${t}\n\n${l.map(i => '- ' + i).join('\n')}\n\n` : '';
writeFileSync('dist/notas.md', `${bloco('Novo', novidades)}${bloco('Corrigido', correcoes)}## Instalar\n\nBaixe o \`${nome}\` e execute. O instalador não é assinado, então o Windows avisa na primeira vez: **Mais informações** e **Executar assim mesmo**.\n\nSHA-256: \`${sha256}\`\n`);
sh('gh', ['release', 'create', tag, exe, '-R', REPO, '--target', sha, '--title', `Primeira Linha ${version}`, '--notes-file', 'dist/notas.md', '--latest']);
writeFileSync('latest.json', JSON.stringify({ versao: version, data, tamanho, sha256, novidades, correcoes }, null, 2) + '\n');
sh('git', ['add', 'latest.json']); sh('git', ['commit', '-m', `Publicar ${tag} para o aviso do app`, ...(process.env.CLAUDECODE ? ['-m', 'Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>'] : [])]); sh('git', ['push', 'origin', 'main']);
console.log(`${tag} lançada: ${(tamanho / 1e6).toFixed(0)} MB, ${sha256}`);
