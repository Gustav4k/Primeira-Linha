"""Junta imagem e som e atualiza o catálogo do app: python montar.py [js python ...] (sem nada: todos os que já foram filmados)."""
import sys, json, re, subprocess, hashlib, pathlib
AQUI = pathlib.Path(__file__).resolve().parent; APP = AQUI.parent / 'app/videos'; PRONTOS = AQUI / 'saida/prontos'; PRONTOS.mkdir(exist_ok=True)
TODAS = 'js python html css ts sql java c cpp csharp php go'.split()
hora = lambda s: f'{int(s // 3600):02}:{int(s // 60 % 60):02}:{s % 60:06.3f}'
def montar(L):
    P = AQUI / 'saida' / L; tempo = json.loads((P / 'tempo.json').read_text('utf8')); D = tempo['dur']
    R = json.loads(subprocess.run(['node', '-e', "global.ROTEIROS={};require(process.argv[1]);const r=Object.values(ROTEIROS)[0];console.log(JSON.stringify({titulo:r.titulo,cap:r.cenas.map(c=>[c.cap||'',c.tipo])}))", str(AQUI / 'roteiros' / f'{L}.js')], capture_output=True, check=True, encoding='utf8').stdout)
    mp4 = PRONTOS / f'primeira-linha-{L}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-r', '60', '-i', str(P / 'imagem.h264'), '-i', str(P / 'som.wav'), '-t', f'{D:.3f}', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-tune', 'animation', '-threads', '5', '-g', '120', '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-map_metadata', '-1', '-metadata', f"title={R['titulo']}", str(mp4)], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp4)], capture_output=True, text=True, check=True).stdout); assert d >= 150 and abs(d - D) < .2, (L, d, D)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{tempo['cenas'][0]['t1'] - .7:.2f}", '-i', str(mp4), '-frames:v', '1', '-vf', 'scale=960:-2:flags=lanczos:in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601,format=yuv420p', '-quality', '86', str(APP / f'{L}.webp')], check=True)
    leg = tempo['legendas']; assert all(a < b <= D for a, b, _ in leg) and all(x[1] <= y[0] + .01 for x, y in zip(leg, leg[1:])), L + ': legendas fora de ordem'
    (APP / f'{L}.vtt').write_text('WEBVTT\n\n' + '\n'.join(f'{hora(a)} --> {hora(b)}\n{t}\n' for a, b, t in leg), 'utf8', newline='\n')
    caps = [{'t': round(z['t0'], 1), 'nome': n or 'Para lembrar'} for z, (n, tipo) in zip(tempo['cenas'], R['cap']) if n or tipo == 'resumo']; caps = caps if caps[0]['t'] < 1 else [{'t': 0, 'nome': 'Abertura'}] + caps
    return {'arquivo': mp4.name, 'titulo': R['titulo'], 'tamanho': mp4.stat().st_size, 'sha256': hashlib.sha256(mp4.read_bytes()).hexdigest(), 'duracao': round(d, 1), 'capitulos': caps, 'legendas': f'{L}.vtt', 'capa': f'{L}.webp'}
for L in sys.argv[1:] or [l for l in TODAS if (AQUI / 'saida' / l / 'imagem.h264').exists()]:
    v = montar(L); (PRONTOS / f'{L}.json').write_text(json.dumps(v, ensure_ascii=False), 'utf8'); print(L, f"{v['duracao']} s, {v['tamanho'] / 1e6:.1f} MB, {len(v['capitulos'])} capítulos", flush=True)
vs = {l: json.loads((PRONTOS / f'{l}.json').read_text('utf8')) for l in TODAS if (PRONTOS / f'{l}.json').exists()}
(APP / 'videos.json').write_text(json.dumps({'release': 'videos-v1', 'videos': vs}, ensure_ascii=False, indent=1) + '\n', 'utf8', newline='\n')
