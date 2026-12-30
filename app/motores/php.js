self.document = { currentScript: null, addEventListener() {} }; // o pacote só tem versão para página; aqui roda em um Worker
self.window = self;
const { PhpBase } = await import('./php/PhpBase.mjs');
const php = new PhpBase(import('./php/php8.4-web.mjs'), { version: '8.4', autoTransaction: false });
let tamanho = 0;
const solta = e => { for (const t of e.detail) if ((tamanho += t.length) < 200000) postMessage({ parte: t }); };
php.addEventListener('output', solta);
onmessage = async ({ data: { codigo } }) => {
  tamanho = 0;
  try {
    await php.refresh();
    postMessage({ etapa: 'rodando' });
    await php.run(codigo.includes('<?php') ? codigo : '<?php ' + codigo);
    postMessage({ fim: { erro: null } });
  } catch (e) { postMessage({ falhou: String(e) }); }
};
php.binary.then(() => postMessage({ pronto: true }), e => postMessage({ falhou: String(e) }));
