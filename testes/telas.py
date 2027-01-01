# Percorre as telas do app como uma pessoa faria. Uso: python testes/telas.py [aula|ajustes|rascunho|atualizar]
import json, sys, tempfile, threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from util import abrir
def confere(ok, o): print('OK ' if ok else 'RUIM', o); confere.ruins += not ok
confere.ruins = 0
ir = lambda g, h, espera='#app h1': (g.evaluate('h=>{location.hash=h}', h), g.wait_for_timeout(1100), g.wait_for_selector(espera))

def aula(g):
    ir(g, 'php-1')
    confere(g.locator('#menu [aria-current]').count() == 0 and 'Aula 1' in g.inner_text('.numero'), 'abre a aula')
    g.fill('#codigo', '<?php\necho "Hoje eu quero suco";'); g.keyboard.press('Control+Enter'); g.wait_for_selector('#veredito.faltou')
    confere('Hoje eu quero suco' in g.inner_text('.comparar'), 'compara o que saiu com o pedido')
    g.fill('#codigo', '<?php\necho "oi'); g.click('#rodar'); g.wait_for_selector('#veredito.faltou h3:has-text("aspas"), #veredito.faltou .original')
    confere(True, 'explica o erro: ' + g.inner_text('#veredito h3'))
    g.click('#dica'); confere(g.locator('#dicas li').count() == 1, 'dica')
    g.click('#explicar'); confere('echo' in g.inner_text('#explicado'), 'explica as palavras do código')
    confere(g.inner_text('.modelo .tela') == 'Hoje eu quero mate' and 'mate' not in g.inner_text('.modelo .codigo') and g.locator('.linhas li').count() == 3, 'quadro mostra o resultado e um código parecido, sem a resposta')
    g.click('#modelo-chave'); confere(not g.is_visible('.modelo .codigo') and not g.is_visible('.linhas'), 'esconde o quadro')
    g.click('#modelo-chave'); confere(g.is_visible('.modelo .codigo'), 'mostra o quadro de novo')
    g.click('#ver-resposta'); confere('Quer mesmo ver agora?' in g.inner_text('#resposta'), 'pergunta antes de mostrar a resposta')
    g.click('#revelar'); confere('Resposta comentada' in g.inner_text('#resposta'), 'mostra a resposta')
    g.fill('#codigo', g.evaluate("AULAS.find(a=>a.id==='php-1').resposta")); g.click('#rodar'); g.wait_for_selector('#veredito.passou')
    confere(g.evaluate("situacao('php-1')") == 'vi', 'marca como vi a resposta')
    g.click('#recomecar'); g.wait_for_selector('#caixa[open]'); g.click('#caixa .botao'); g.wait_for_timeout(1100)
    confere(g.evaluate("situacao('php-1')") == 'nada', 'recomeçar limpa a marca')
    # Conta pronta no lugar do laço: o resultado sai certo, mas não vale
    ir(g, 'js-11'); g.fill('#codigo', 'let duracoes = [4, 3, 5, 3, 6]\nlet total = 4 + 3 + 5 + 3 + 6\nfor (let minutos of duracoes) {\n}\nconsole.log(total)'); g.click('#rodar'); g.wait_for_selector('#veredito.faltou')
    confere('Troquei' in g.inner_text('#veredito') and g.evaluate("situacao('js-11')") != 'sozinho', 'recusa a conta pronta e explica')
    ir(g, 'cs-6'); g.check('input[value="30"]', force=True); g.click('#palpite .botao'); g.wait_for_selector('#veredito.passou'); confere(True, 'palpite certo')
    ir(g, ''); confere('Continuar' in g.inner_text('.abertura .botao'), 'início oferece continuar')

def ajustes(g):
    ir(g, 'ajustes')
    g.check('input[value="mata"]', force=True); g.evaluate("document.querySelector('#a-letra').value=22;document.querySelector('#a-letra').dispatchEvent(new Event('input'))")
    g.check('input[name="movimento"][value="nada"]', force=True)
    g.click('#a-confete')
    g.reload(); g.wait_for_selector('#app h1')
    confere(g.evaluate("[ajustes.tema,ajustes.letra,ajustes.movimento,ajustes.confete].join()") == 'mata,22,nada,false', 'ajustes continuam depois de reabrir')
    confere(g.evaluate("getComputedStyle(document.body).backgroundColor") == 'rgb(12, 59, 48)', 'tema aplicado')
    # Contraste do texto em todos os temas e das cores das linguagens
    pior = g.evaluate("""()=>{const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},R=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
      return Math.min(...Object.values(TEMAS).flatMap(([,f,t,c])=>[R(f,t),R(c,t)]),...TRILHAS.map(t=>R(t.cor,'#17151f')))}""")
    confere(pior >= 4.5, f'contraste mínimo {pior:.1f}')
    for largura in (860, 1920):
        g.set_viewport_size({'width': largura, 'height': 640 if largura == 860 else 1080})
        for h in ['', 't/cpp', 'cpp-7', 'sql-6', 'rascunho/go', 'dicionario', 'ajustes', 'videos']:
            ir(g, h); sobra = g.evaluate("rolagem.scrollWidth-rolagem.clientWidth"); corta = g.evaluate("document.querySelector('.janela').getBoundingClientRect().right>innerWidth+1")
            if sobra > 1 or corta: confere(False, f'{h or "início"} sobra {sobra}px em {largura}')
    confere(True, 'telas conferidas em 860 e 1920')

def rascunho(g):
    for l in g.evaluate('ORDEM'):
        ir(g, 'rascunho/' + l); g.click('#rodar')
        if l in ('html', 'css'):
            g.wait_for_timeout(500); f = [x for x in g.frames if x.url.startswith('app://quadro')][-1]
            if l == 'html': f.click('button'); confere(f.inner_text('button') == '1 cliques', 'rascunho html com script')
            else: confere(f.evaluate("getComputedStyle(document.querySelector('h1')).color") == 'rgb(255, 99, 71)', 'rascunho css')
            confere(f.evaluate("fetch('https://example.com').then(()=>1,()=>0)") == 0 and f.evaluate("typeof ponte") == 'undefined', 'quadro sem internet e sem a ponte')
        else:
            g.wait_for_function("document.querySelector('#rodar').getAttribute('aria-disabled')===null && !document.querySelector('.vazio')", timeout=30000)
            confere(not g.locator('#veredito.faltou').count(), f'rascunho {l}: ' + g.inner_text('#saida').replace('\n', ' / ')[:60])
    g.fill('#codigo', 'package main\nfunc main() { for { } }'); g.click('#rodar'); g.wait_for_selector('#veredito.faltou', timeout=20000)
    confere('não parava' in g.inner_text('#veredito'), 'para o laço infinito'); g.erros.clear()

def atualizar(_):
    latest = {'versao': '9.9.9', 'data': '2027-01-15', 'tamanho': 150000000, 'sha256': 'a' * 64, 'novidades': ['Novidade **um**', 'Novidade dois'], 'correcoes': ['Conserto']}
    class S(BaseHTTPRequestHandler):
        def do_GET(self): self.send_response(200); self.end_headers(); self.wfile.write(json.dumps(latest).encode())
        def log_message(self, *a): pass
    srv = HTTPServer(('127.0.0.1', 0), S); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with abrir(env={'PRIMEIRA_LATEST': f'http://127.0.0.1:{srv.server_port}/latest.json'}) as g:
        g.wait_for_selector('#caixa.atualizacao[open]', timeout=9000); g.wait_for_timeout(900); g.screenshot(path='.voz/atualizacao.png')
        t = g.inner_text('#caixa'); confere(all(x in t for x in ['9.9.9', 'O que há de novo', 'Novidade um', 'Conserto', 'Baixar e instalar', 'Agora não']), 'aviso com novidades e botões')
        g.click('text=Agora não'); confere(g.is_visible('#tem-nova') and not g.evaluate('caixa.open'), '"Agora não" fecha e deixa o botão na barra')
        g.evaluate('procurarNova()'); g.wait_for_timeout(500); confere(not g.evaluate('caixa.open'), 'não insiste com a mesma versão')
        ir(g, 'ajustes'); g.click('#procurar'); g.wait_for_selector('#caixa[open]'); confere(True, 'procurar atualizações abre de novo')
        g.click('text=Baixar e instalar'); g.wait_for_selector('#recados .ruim', timeout=20000); confere('não foi baixada' in g.inner_text('#recados'), 'download que falha avisa: ' + g.inner_text('#recados'))
        g.click('.janela [data-janela="maximizar"]'); g.wait_for_timeout(600); confere(g.evaluate("document.documentElement.classList.contains('maximizada')"), 'maximizar')
        latest['versao'] = g.evaluate('sobre.versao'); g.click('#procurar'); g.wait_for_timeout(700); confere('mais nova' in g.inner_text('#estado-nova'), 'diz quando já está em dia')
        latest['versao'] = '../../x'; g.click('#procurar'); g.wait_for_timeout(700); confere('Não consegui' in g.inner_text('#estado-nova'), 'recusa versão malformada')

partes = {'aula': aula, 'ajustes': ajustes, 'rascunho': rascunho, 'atualizar': atualizar}
for n in sys.argv[1:] or partes:
    if n == 'atualizar': atualizar(None); continue
    with abrir() as g:
        partes[n](g); confere(not g.erros, f'{n}: sem erros no console {g.erros[:3]}')
sys.exit(bool(confere.ruins))
