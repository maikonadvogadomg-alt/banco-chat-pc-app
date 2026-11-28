/* Banco + Chat IA — 90-inicio.js: liga tudo */
(function (B) {
  'use strict';
  const $ = B.$;
  $('#versao').textContent = 'v' + B.versao;
  B.$$('.aba').forEach((b) => { b.onclick = () => B.abrirAba(b.dataset.aba); });
  B.abrirAba(B.pref.get('aba', 'chat'));
  // cores (só as simples: escuro e claro)
  const tema = (t) => { if (t) document.documentElement.dataset.tema = t; else delete document.documentElement.dataset.tema; B.pref.set('tema', t); };
  tema(B.pref.get('tema', '')); B.$$('[data-tema]').forEach((b) => { b.onclick = () => tema(b.dataset.tema); });
  // proxy
  $('#cf-proxy').checked = B.pref.get('proxy', false);
  $('#cf-proxy').onchange = () => { B.pref.set('proxy', $('#cf-proxy').checked); if ($('#cf-proxy').checked) B.aviso('⚠️ Ligado. A chave passa pelo corsproxy.io: use só para testar e depois gere outra.', 'er', 6000); };
  // voz
  $('#cf-voz').value = B.pref.get('voz', 'pt-BR-FranciscaNeural');
  $('#cf-voz').onchange = () => B.pref.set('voz', $('#cf-voz').value);
  $('#cf-voz-teste').onclick = async () => { $('#cf-voz-st').textContent = '⏳'; try { const r = await fetch('http://127.0.0.1:7790/ping'); $('#cf-voz-st').textContent = r.ok ? '🟢 voz ligada' : '🔴'; B.falar('Olá, Maikon. Esta é a voz natural.'); } catch (e) { $('#cf-voz-st').textContent = '🔴 desligada (abra o programa do PC, ou no Termux: python ~/voz-francisco.py)'; } };
  // histórico no banco
  $('#cf-salvar-banco').checked = B.pref.get('salvarBanco', false);
  $('#cf-salvar-banco').onchange = () => B.pref.set('salvarBanco', $('#cf-salvar-banco').checked);
  $('#cf-criar-hist').onclick = () => B.criarHistorico();
  // backup do app (sem as chaves)
  $('#cf-bk').onclick = async () => B.baixar('banco-chat-backup-' + B.hoje() + '.json', JSON.stringify({ app: 'banco-chat', versao: B.versao, data: new Date().toISOString(), conversas: await B.idb.todas() }), 'application/json');
  $('#cf-bk-in').onclick = () => $('#cf-bk-arq').click();
  $('#cf-bk-arq').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const j = JSON.parse(await f.text()); let n = 0; for (const c of j.conversas || []) { if (c && c.id && c.msgs) { await B.idb.gravar(c); n++; } } B.aviso('⬆ Trouxe ' + n + ' conversa(s).', 'ok'); B.chatIniciar(); } catch (er) { B.aviso('Arquivo não reconhecido.', 'er'); } };
  B.pintarChaves(); B.chatIniciar();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})(window.B);
