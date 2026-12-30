# Abre o app de verdade, sem mostrar janela e sem som, com um perfil separado do da pessoa.
import os, socket, subprocess, sys, tempfile, time, urllib.request
from contextlib import contextmanager
from pathlib import Path
from playwright.sync_api import sync_playwright
RAIZ = Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding='utf8')

@contextmanager
def abrir(perfil=None, env=None, largura=1320, altura=860, exe=None):
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); porta = s.getsockname()[1]
    perfil = perfil or tempfile.mkdtemp(prefix='primeira-')
    amb = {**os.environ, 'PRIMEIRA_TESTE': '1', 'PRIMEIRA_PERFIL': perfil, **(env or {})}
    amb.pop('ELECTRON_RUN_AS_NODE', None)
    cmd = [str(exe)] if exe else [str(RAIZ / 'node_modules/electron/dist/electron.exe'), str(RAIZ)]
    proc = subprocess.Popen(cmd + [f'--remote-debugging-port={porta}'], env=amb, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(100):
            try: urllib.request.urlopen(f'http://127.0.0.1:{porta}/json/version', timeout=1); break
            except OSError: time.sleep(.2)
        with sync_playwright() as p:
            nav = p.chromium.connect_over_cdp(f'http://127.0.0.1:{porta}')
            for _ in range(100):
                pags = [g for c in nav.contexts for g in c.pages if g.url.startswith('app://primeira')]
                if pags: break
                time.sleep(.1)
            g = pags[0]
            g.erros = []
            g.on('pageerror', lambda e: g.erros.append(str(e)))
            g.on('console', lambda m: g.erros.append(m.text) if m.type == 'error' else None)
            if largura: g.set_viewport_size({'width': largura, 'height': altura})
            g.wait_for_selector('#app h1')
            yield g
    finally:
        subprocess.run(['taskkill', '/PID', str(proc.pid), '/T', '/F'], capture_output=True)
