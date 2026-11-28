/* Banco + Chat IA — 10-chaves.js: reconhece a chave, guarda várias, fila do revezamento, testa */
(function (B) {
  'use strict';
  const $ = B.$;
  const PROV = B.PROV = {
    gemini: { nome: 'Gemini', ic: '🔵', modelo: 'gemini-2.5-flash' },
    groq: { nome: 'Groq', ic: '⚡', modelo: 'llama-3.3-70b-versatile', base: 'https://api.groq.com/openai/v1' },
    perplexity: { nome: 'Perplexity', ic: '🔎', modelo: 'sonar', base: 'https://api.perplexity.ai' },
    openrouter: { nome: 'OpenRouter', ic: '🔀', modelo: 'openrouter/auto', base: 'https://openrouter.ai/api/v1' },
    monica: { nome: 'Monica', ic: '🟣', modelo: 'gpt-4o-mini', base: 'https://openapi.monica.im/v1' },
    openai: { nome: 'OpenAI', ic: '🟢', modelo: 'gpt-4o-mini', base: 'https://api.openai.com/v1' },
    claude: { nome: 'Claude', ic: '🟠', modelo: 'claude-sonnet-5-5' },
    xai: { nome: 'Grok', ic: '✖️', modelo: 'grok-3-mini', base: 'https://api.x.ai/v1' },
    ollama: { nome: 'Ollama', ic: '🦙', modelo: '' },
  };
  B.reconhecer = (v) => { v = String(v || '').trim(); return /^(AIza|AQ\.)/.test(v) ? 'gemini' : /^gsk_/.test(v) ? 'groq' : /^pplx-/.test(v) ? 'perplexity' : /^sk-or-/.test(v) ? 'openrouter' : /^sk-ant-/.test(v) ? 'claude' : /^xai-/.test(v) ? 'xai' : ''; };
  // a fila: [{id, prov, chave, nome, modelo, ok}]
  B.fila = () => B.pref.get('fila', []);
  const gravar = (f) => { B.pref.set('fila', f); pintar(); B.chatIas && B.chatIas(); };
  const esconder = (v) => !v ? '' : v.length <= 10 ? '••••' : v.slice(0, 5) + '••••' + v.slice(-4);

  $('#k-tipo').innerHTML = Object.entries(PROV).filter(([k]) => k !== 'ollama').map(([k, p]) => '<option value="' + k + '">' + p.ic + ' ' + p.nome + '</option>').join('');
  $('#k-valor').oninput = () => { const t = B.reconhecer($('#k-valor').value); $('#k-msg').textContent = t ? '✅ Reconheci: ' + PROV[t].nome : ($('#k-valor').value.trim().startsWith('sk-') ? '❔ Começa com sk-: é Monica ou OpenAI? Escolha na lista.' : ''); if (t) $('#k-tipo').value = t; };
  $('#k-olho').onclick = () => { const f = $('#k-valor'); f.type = f.type === 'password' ? 'text' : 'password'; };
  $('#k-add').onclick = () => {
    const chave = $('#k-valor').value.trim(); if (!chave) return B.aviso('Cole a chave.', 'er');
    const f = B.fila(); if (f.some((x) => x.chave === chave)) return B.aviso('Essa chave já está na fila.', 'er');
    const prov = $('#k-tipo').value;
    f.push({ id: Date.now().toString(36), prov, chave, nome: $('#k-nome').value.trim() || PROV[prov].nome, modelo: PROV[prov].modelo });
    gravar(f); $('#k-valor').value = ''; $('#k-nome').value = ''; $('#k-msg').textContent = '💾 Guardada. Toque em 🧪 para testar.';
  };

  function pintar() {
    const f = B.fila();
    $('#k-lista').innerHTML = f.length ? f.map((x, i) => '<div class="chave" data-i="' + i + '"><div class="linha"><b style="flex:1">' + (i + 1) + '. ' + PROV[x.prov].ic + ' ' + B.esc(x.nome) + '</b><span class="mut">' + B.esc(esconder(x.chave)) + '</span></div>' +
      '<div class="linha"><input data-mod value="' + B.esc(x.modelo || '') + '" placeholder="modelo" style="flex:1;min-width:140px"><button data-x="cima">⬆</button><button data-x="baixo">⬇</button><button data-x="testar">🧪</button><button data-x="tirar">✕</button></div><div class="mut" data-r>' + (x.ok === true ? '✅ funcionou no último teste' : x.ok === false ? '❌ falhou no último teste' : '') + '</div></div>').join('')
      : '<p class="mut">Nenhuma chave ainda. Cole uma lá em cima.</p>';
  }
  $('#k-lista').onclick = async (e) => {
    const b = e.target.closest('[data-x]'); if (!b) return; const i = +b.closest('[data-i]').dataset.i; const f = B.fila(); const x = f[i];
    if (b.dataset.x === 'cima' && i > 0) { [f[i - 1], f[i]] = [f[i], f[i - 1]]; gravar(f); }
    if (b.dataset.x === 'baixo' && i < f.length - 1) { [f[i + 1], f[i]] = [f[i], f[i + 1]]; gravar(f); }
    if (b.dataset.x === 'tirar' && confirm('Tirar "' + x.nome + '" da fila?')) { f.splice(i, 1); gravar(f); }
    if (b.dataset.x === 'testar') { const r = b.closest('.chave').querySelector('[data-r]'); r.textContent = '⏳ testando…'; r.innerHTML = await testar(i); }
  };
  $('#k-lista').onchange = (e) => { if (!e.target.matches('[data-mod]')) return; const i = +e.target.closest('[data-i]').dataset.i; const f = B.fila(); f[i].modelo = e.target.value.trim(); B.pref.set('fila', f); B.chatIas && B.chatIas(); };
  async function testar(i) {
    const f = B.fila(); const x = f[i];
    try { const t = await B.ia.chamarUma(x, [{ role: 'user', content: 'Responda só: ok' }], 'Responda em uma palavra.'); f[i].ok = true; B.pref.set('fila', f); return '<span class="ok">✅ Funciona (' + B.esc(String(t).slice(0, 40)) + ')</span>'; }
    catch (e) { f[i].ok = false; B.pref.set('fila', f); return '<span class="er">❌ ' + B.esc(e.message) + '</span>'; }
  }
  $('#k-testar-todas').onclick = async () => { const f = B.fila(); for (let i = 0; i < f.length; i++) { const r = B.$$('#k-lista [data-r]')[i]; if (r) r.textContent = '⏳ testando…'; const h = await testar(i); const r2 = B.$$('#k-lista [data-r]')[i]; if (r2) r2.innerHTML = h; } };

  // 🦙 Ollama
  $('#k-ollama').value = B.pref.get('ollama', 'http://127.0.0.1:11434');
  $('#k-ollama').onchange = () => B.pref.set('ollama', $('#k-ollama').value.trim().replace(/\/+$/, ''));
  $('#k-ollama-ver').onclick = async () => {
    const u = $('#k-ollama').value.trim().replace(/\/+$/, ''); B.pref.set('ollama', u);
    try { const j = await (await fetch(u + '/api/tags')).json(); const l = (j.models || []).map((m) => m.name); $('#k-ollama-mod').innerHTML = l.map((m) => '<option>' + B.esc(m) + '</option>').join(''); $('#k-ollama-msg').textContent = l.length ? '✅ ' + l.length + ' modelo(s).' : 'Ligado, mas sem modelos (ollama pull qwen2.5:1.5b).'; }
    catch (e) { $('#k-ollama-msg').textContent = '❌ O Ollama não respondeu. Está ligado? (no Termux: OLLAMA_ORIGINS="*" ollama serve)'; }
  };
  $('#k-ollama-add').onclick = () => { const m = $('#k-ollama-mod').value; if (!m) return B.aviso('Toque em 🔄 Ver modelos primeiro.', 'er'); const f = B.fila(); f.push({ id: Date.now().toString(36), prov: 'ollama', chave: '', nome: 'Ollama ' + m, modelo: m }); gravar(f); };

  B.pintarChaves = pintar;
})(window.B);
