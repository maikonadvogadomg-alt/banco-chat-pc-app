/* Banco + Chat IA — 00-base.js: ajudantes, preferências, avisos, abas, CONFIRMO, guardar (IndexedDB) */
(function () {
  'use strict';
  const B = (window.B = {});
  B.versao = '28/11-A';
  B.$ = (s, el) => (el || document).querySelector(s);
  B.$$ = (s, el) => [...(el || document).querySelectorAll(s)];
  B.esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // preferências (localStorage, sempre com try)
  B.pref = {
    get(k, d) { try { const v = localStorage.getItem('bc:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bc:' + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem('bc:' + k); } catch (e) {} },
  };
  B.aviso = (t, tipo, ms) => { const d = document.createElement('div'); d.className = tipo || ''; d.textContent = t; B.$('#avisos').appendChild(d); setTimeout(() => d.remove(), ms || 4000); };
  B.baixar = (nome, dados, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(dados instanceof Blob ? dados : new Blob([dados], { type: tipo || 'text/plain;charset=utf-8' })); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
  B.hoje = () => new Date().toISOString().slice(0, 10);
  // abas
  B.abrirAba = (n) => { B.$$('.aba').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === n)); B.$$('.tela').forEach((t) => t.classList.toggle('ativa', t.id === 'tela-' + n)); B.pref.set('aba', n); };
  // ✋ CONFIRMO para comandos que mudam/apagam
  B.confirmar = (texto) => new Promise((ok) => {
    const m = B.$('#modal'); B.$('#modal-sql').textContent = String(texto).slice(0, 4000); B.$('#modal-in').value = ''; m.hidden = false; B.$('#modal-in').focus();
    const fim = (v) => { m.hidden = true; ok(v); };
    B.$('#modal-nao').onclick = () => fim(false);
    B.$('#modal-sim').onclick = () => fim(B.$('#modal-in').value.trim().toUpperCase() === 'CONFIRMO');
  });
  // 💾 IndexedDB simples (conversas e anexos grandes, sem limite de tamanho do localStorage)
  let dbP = null;
  function db() { if (!dbP) dbP = new Promise((ok, er) => { const r = indexedDB.open('banco-chat', 1); r.onupgradeneeded = () => { r.result.createObjectStore('conversas', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => er(r.error); }); return dbP; }
  B.idb = {
    async todas() { const d = await db(); return new Promise((ok) => { const r = d.transaction('conversas').objectStore('conversas').getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => ok([]); }); },
    async pegar(id) { const d = await db(); return new Promise((ok) => { const r = d.transaction('conversas').objectStore('conversas').get(id); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); },
    async gravar(c) { const d = await db(); return new Promise((ok) => { const t = d.transaction('conversas', 'readwrite'); t.objectStore('conversas').put(c); t.oncomplete = () => ok(true); t.onerror = () => ok(false); }); },
    async apagar(id) { const d = await db(); return new Promise((ok) => { const t = d.transaction('conversas', 'readwrite'); t.objectStore('conversas').delete(id); t.oncomplete = () => ok(true); }); },
  };
  // 🔀 buscar com cascata: direto → programa do PC (/proxy/ia) → corsproxy.io (só se ligado)
  B.noPC = () => location.hostname === '127.0.0.1' && !!location.port;
  B.buscar = async function (url, op) {
    op = op || {};
    try { return await fetch(url, op); } catch (e) {
      if (e.name === 'AbortError') throw e;
      if (B.noPC()) { try { const r = await fetch('/proxy/ia', Object.assign({}, op, { headers: Object.assign({}, op.headers || {}, { 'x-destino': url }) })); if (r.status !== 400 && r.status !== 404) return r; } catch (e2) {} }
      if (B.pref.get('proxy', false)) return fetch('https://corsproxy.io/?' + encodeURIComponent(url), op);
      const er = new Error('o navegador bloqueou (CORS). No programa do PC vai direto; aqui, ligue o 🔀 proxy em ⚙️ Config só para testar.'); er.cors = true; throw er;
    }
  };
  // 🎤 falar (reconhecimento de voz do aparelho, em português)
  B.ouvir = function (botao, aoTexto) {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return B.aviso('Este aparelho não deixa falar aqui. Use o 🎤 do teclado.', 'er');
    const r = new R(); r.lang = 'pt-BR'; r.interimResults = false; r.continuous = false; const t0 = botao.textContent; botao.textContent = '🔴';
    r.onresult = (e) => aoTexto([...e.results].map((x) => x[0].transcript).join(' '));
    r.onend = r.onerror = () => { botao.textContent = t0; };
    try { r.start(); } catch (e) { botao.textContent = t0; }
  };
})();
