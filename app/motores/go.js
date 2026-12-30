// Go: interpretador Yaegi. Ele roda tudo de uma vez, então o texto só aparece no fim.
importScripts('go/wasm_exec.js');
const go = new Go();
WebAssembly.instantiateStreaming(fetch('go/yaegi-browser.wasm'), go.importObject).then(({ instance }) => {
  go.run(instance);
  postMessage({ pronto: true });
}).catch(e => postMessage({ falhou: String(e) }));
onmessage = async ({ data: { codigo } }) => {
  postMessage({ etapa: 'rodando' });
  const partes = [], antes = { log: console.log, error: console.error };
  console.log = console.error = (...p) => partes.push(p.join(' ') + '\n');
  try {
    yaegi.reset();
    const r = await yaegi.eval(codigo);
    postMessage({ fim: { cru: { partes, erro: r.success ? null : String(r.error) } } });
  } catch (e) { postMessage({ falhou: String(e) }); }
  finally { Object.assign(console, antes); }
};
