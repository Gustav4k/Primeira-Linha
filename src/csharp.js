// C#: usa o compilador que já vem no Windows (.NET Framework). O programa da pessoa roda em uma pasta temporária, com tempo limitado.
const { app } = require('electron');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const CSC = path.join(process.env.WINDIR || 'C:\\Windows', 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe');
const LIMITE = 5000;

// Abre o Main da aula, garante acentos na saída e diz a linha quando o programa quebra.
const PARTIDA = `using System; using System.IO; using System.Reflection; using System.Text;
static class PrimeiraLinhaPartida {
  static int Main() {
    var sai = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)); sai.AutoFlush = true; Console.SetOut(sai);
    MethodInfo alvo = null;
    foreach (var t in Assembly.GetExecutingAssembly().GetTypes()) {
      if (t == typeof(PrimeiraLinhaPartida)) continue;
      var m = t.GetMethod("Main", BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic);
      if (m != null) alvo = m;
    }
    if (alvo == null) { Console.Error.WriteLine("\\u0001SemMain\\u00010"); return 1; }
    try { alvo.Invoke(null, alvo.GetParameters().Length == 0 ? null : new object[] { new string[0] }); return 0; }
    catch (TargetInvocationException e) {
      var x = e.InnerException; int linha = 0;
      foreach (var f in new System.Diagnostics.StackTrace(x, true).GetFrames() ?? new System.Diagnostics.StackFrame[0])
        if ((f.GetFileName() ?? "").EndsWith("aula.cs")) { linha = f.GetFileLineNumber(); break; }
      Console.Error.WriteLine("\\u0001" + x.GetType().Name + "\\u0001" + linha); return 1;
    }
  }
}`;

const roda = (exe, args, cwd, limite, aoSair) => new Promise(ok => {
  const p = spawn(exe, args, { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const leitor = new TextDecoder();
  let saida = '', erros = '', parou = false;
  const fim = codigo => { clearTimeout(relogio); ok({ codigo, saida, erros, parou }); };
  const relogio = setTimeout(() => { parou = true; p.kill(); }, limite);
  p.stdout.on('data', d => { const t = leitor.decode(d, { stream: true }); if (saida.length < 200000) { saida += t; aoSair && aoSair(t); } });
  p.stderr.on('data', d => { if (erros.length < 20000) erros += d; });
  p.on('error', () => fim(-1));
  p.on('close', fim);
});

let vez = Promise.resolve();
const existe = () => fs.existsSync(CSC);
function rodar(codigo, aoSair) {
  return vez = vez.catch(() => {}).then(async () => {
    if (!existe()) return { erro: { tipo: 'semCsharp', original: '', linha: null } };
    const pasta = fs.mkdtempSync(path.join(app.getPath('temp'), 'primeira-linha-cs-'));
    try {
      fs.writeFileSync(path.join(pasta, 'aula.cs'), '\ufeff' + codigo);
      fs.writeFileSync(path.join(pasta, 'partida.cs'), '\ufeff' + PARTIDA);
      const c = await roda(CSC, ['/nologo', '/utf8output', '/debug', '/warn:0', '/main:PrimeiraLinhaPartida', '/out:aula.exe', 'aula.cs', 'partida.cs'], pasta, 30000);
      if (c.codigo !== 0) {
        const m = /aula\.cs\((\d+),\d+\): error (CS\d+): (.+)/.exec(c.saida);
        return { erro: { tipo: 'codigo', original: m ? `${m[2]}: ${m[3].trim()}` : (c.saida || c.erros).slice(0, 300) || 'csc', linha: m ? +m[1] : null } };
      }
      const r = await roda(path.join(pasta, 'aula.exe'), [], pasta, LIMITE, aoSair);
      if (r.parou) return { erro: { tipo: 'tempo', original: '', linha: null } };
      const m = /\u0001(\w+)\u0001(\d+)/.exec(r.erros);
      if (m) return { erro: { tipo: 'codigo', original: m[1], linha: +m[2] || null } };
      return { erro: r.codigo ? { tipo: 'codigo', original: /StackOverflow/.test(r.erros) || r.codigo === 3221225725 ? 'StackOverflowException' : r.erros.slice(0, 300) || 'código ' + r.codigo, linha: null } : null };
    } finally { fs.rm(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }, () => {}); }
  });
}
module.exports = { rodar, existe };
