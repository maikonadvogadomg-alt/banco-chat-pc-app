/* Banco + Chat IA — 40-chat.js: conversas (salvam sozinhas), arquivos/imagens/.zip sem limite, 🔁 revezamento,
   ▶ rodar o SQL que a IA sugerir, 📤 mandar a resposta (WhatsApp…), voz natural (Francisca/Francisco) com 🔇 Calar */
(function (B) {
  'use strict';
  const $ = B.$, E = B.esc;
  let conv = null, anexos = [], parador = null;

  // ── texto da IA → HTML (blocos de código, negrito, links) ──
  function md(t) {
    const partes = String(t || '').split(/```/); let h = '';
    partes.forEach((p, i) => {
      if (i % 2) { const m = p.match(/^([\w+-]*)\n?([\s\S]*)$/); const lang = (m[1] || '').toLowerCase(), cod = m[2] || '';
        h += '<pre data-lang="' + E(lang) + '">' + E(cod) + '</pre>' + (/^(sql|postgres|postgresql|psql)$/.test(lang) || (!lang && /^\s*(create|alter|insert|select|update|delete|drop)\b/i.test(cod)) ? '<div class="ferr"><button data-sql>▶ Rodar no banco</button><button data-cop>📋 Copiar</button></div>' : '<div class="ferr"><button data-cop>📋 Copiar</button></div>'); }
      else h += E(p).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s<)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
    });
    return h;
  }

  // ── conversas (IndexedDB: guardam sozinhas, sem limite de tamanho) ──
  const novaConv = () => ({ id: 'c' + Date.now().toString(36), titulo: 'Conversa nova', criado: Date.now(), msgs: [] });
  async function listarConvs() {
    const l = (await B.idb.todas()).sort((a, b) => (b.mudado || b.criado) - (a.mudado || a.criado));
    $('#ch-conv').innerHTML = l.map((c) => '<option value="' + c.id + '">' + E(c.titulo) + ' · ' + new Date(c.mudado || c.criado).toLocaleDateString('pt-BR') + '</option>').join('') || '<option value="">(nenhuma)</option>';
    if (conv) $('#ch-conv').value = conv.id; return l;
  }
  async function salvar() { if (!conv) return; conv.mudado = Date.now(); await B.idb.gravar(conv); B.pref.set('convAtual', conv.id); }
  async function abrir(id) { conv = (id && (await B.idb.pegar(id))) || novaConv(); pintar(); await listarConvs(); }
  $('#ch-conv').onchange = () => abrir($('#ch-conv').value);
  $('#ch-nova').onclick = async () => { conv = novaConv(); await salvar(); pintar(); listarConvs(); };
  $('#ch-apagar').onclick = async () => { if (!conv || !confirm('Apagar esta conversa deste aparelho?')) return; await B.idb.apagar(conv.id); conv = null; const l = await listarConvs(); abrir(l[0] && l[0].id); };
  $('#ch-baixar').onclick = () => { if (!conv) return; B.baixar('conversa-' + B.hoje() + '.md', '# ' + conv.titulo + '\n\n' + conv.msgs.map((m) => '## ' + (m.role === 'user' ? '🧑 Você' : '🤖 ' + (m.ia || 'IA')) + '\n\n' + m.content + ((m.anexos || []).length ? '\n\n📎 ' + m.anexos.map((a) => a.nome).join(', ') : '')).join('\n\n') + '\n', 'text/markdown;charset=utf-8'); };

  function pintarMsg(m, i) {
    const d = document.createElement('div');
    d.className = 'msg ' + (m.role === 'user' ? 'eu' : m.erro ? 'ia erro' : 'ia'); d.dataset.i = i;
    if (m.role === 'user') { d.textContent = m.content; if ((m.anexos || []).length) d.insertAdjacentHTML('beforeend', '<div class="mut">📎 ' + E(m.anexos.map((a) => a.nome).join(', ')) + '</div>'); (m.imagens || []).forEach((im) => d.insertAdjacentHTML('beforeend', '<img src="data:' + im.mime + ';base64,' + im.b64 + '">')); }
    else d.innerHTML = '<div class="quem">' + E(m.ia || 'IA') + '</div>' + md(m.content) + '<div class="ferr"><button data-x="cop">📋</button><button data-x="enviar">📤 Mandar</button><button data-x="ouvir">🔊</button></div>';
    return d;
  }
  function pintar() {
    const el = $('#msgs'); el.innerHTML = '';
    if (!conv || !conv.msgs.length) el.innerHTML = '<div class="msg sis">💬 Escreva ou fale. Se o banco estiver ligado (🗄), a IA já conhece as suas tabelas e pode montar o comando — você confere e toca em ▶ Rodar no banco. Mande .zip, arquivos e imagens pelo 📎.</div>';
    else conv.msgs.forEach((m, i) => el.appendChild(pintarMsg(m, i)));
    window.scrollTo(0, document.body.scrollHeight);
  }

  // ── botões dentro das mensagens ──
  $('#msgs').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const msgEl = b.closest('.msg'); const m = conv && conv.msgs[+msgEl.dataset.i];
    if (b.hasAttribute('data-cop')) { const pre = b.closest('.ferr').previousElementSibling; copiar(pre.textContent); }
    if (b.hasAttribute('data-sql')) { const pre = b.closest('.ferr').previousElementSibling; const alvo = document.createElement('div'); b.closest('.ferr').after(alvo); const r = await B.rodarSQL(pre.textContent, alvo); if (r && !r.ok && r.erro) { const c = document.createElement('button'); c.textContent = '🤖 Pedir para a IA corrigir'; c.onclick = () => perguntar('O comando deu erro no banco.\nComando:\n' + pre.textContent + '\nErro: ' + r.erro + '\nCorrija, mandando o comando certo num bloco ```sql.'); alvo.appendChild(c); } }
    if (!m) return;
    if (b.dataset.x === 'cop') copiar(m.content);
    if (b.dataset.x === 'ouvir') falar(m.content);
    if (b.dataset.x === 'enviar') { // 📤 manda a resposta para o WhatsApp, e-mail… (o que o aparelho oferecer)
      if (navigator.share) navigator.share({ text: m.content }).catch(() => {}); else { copiar(m.content); B.aviso('Copiei. Cole no WhatsApp ou onde quiser.', 'ok'); }
    }
  };
  function copiar(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => B.aviso('📋 Copiado.', 'ok')).catch(() => prompt('Copie:', t)); }

  // ── 📎 anexos: texto inteiro, imagens e .zip (abre e lê tudo que é texto) ──
  const TEXTO = /\.(txt|md|json|csv|tsv|sql|html?|css|js|mjs|cjs|ts|tsx|jsx|py|sh|bat|ps1|xml|yml|yaml|ini|env\.example|log|java|kt|php|rb|go|rs|c|cpp|h)$/i;
  const b64de = (buf) => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  async function lerArquivo(f) {
    if (/\.zip$/i.test(f.name)) {
      const z = await JSZip.loadAsync(f); const nomes = Object.keys(z.files).filter((n) => !z.files[n].dir);
      const textos = [], outros = [];
      for (const n of nomes) { if (/(^|\/)(node_modules|\.git)\//.test(n)) continue; if (TEXTO.test(n)) textos.push('===== ' + n + ' =====\n' + (await z.files[n].async('string'))); else outros.push(n); }
      return { nome: f.name, texto: '📦 ' + f.name + ' (' + nomes.length + ' arquivos)\n' + (outros.length ? 'Arquivos que não são texto: ' + outros.join(', ') + '\n' : '') + '\n' + textos.join('\n\n') };
    }
    if (/^image\//.test(f.type)) return { nome: f.name, imagem: { mime: f.type, b64: b64de(await f.arrayBuffer()) } };
    if (TEXTO.test(f.name) || /^text\//.test(f.type) || !f.type) return { nome: f.name, texto: '===== ' + f.name + ' =====\n' + (await f.text()) };
    return { nome: f.name, texto: '(o arquivo ' + f.name + ' não é texto; só o nome foi junto)' };
  }
  function pintarAnexos() { const el = $('#anexos'); el.hidden = !anexos.length; el.innerHTML = anexos.map((a, i) => '<span>📎 ' + E(a.nome) + (a.texto ? ' (' + Math.round(a.texto.length / 1024) + ' KB)' : '') + ' <a href="#" data-tira="' + i + '">✕</a></span>').join(''); }
  $('#anexos').onclick = (e) => { const t = e.target.closest('[data-tira]'); if (!t) return; e.preventDefault(); anexos.splice(+t.dataset.tira, 1); pintarAnexos(); };
  $('#ch-clip').onclick = () => $('#ch-arq').click();
  $('#ch-arq').onchange = async (e) => { for (const f of e.target.files) { try { B.aviso('⏳ Abrindo ' + f.name + '…'); anexos.push(await lerArquivo(f)); } catch (er) { B.aviso('Não abri ' + f.name + ': ' + er.message, 'er'); } } e.target.value = ''; pintarAnexos(); };

  // ── mandar ──
  const SIS_BASE = 'Você é um assistente em português do Brasil, para um advogado que NÃO sabe programar e NÃO lê inglês. Fale simples e direto. Nunca invente jurisprudência, lei ou número de processo: quando citar, diga a fonte para ele conferir; se não tiver certeza, diga que não tem.\nQuando sugerir comando de banco, ponha num bloco ```sql (ele toca em ▶ Rodar no banco).\n';
  async function sistema() {
    let s = SIS_BASE + B.REGRAS_SQL;
    if ($('#ch-esquema').checked && B.bancoLigado()) { try { s += '\n\nO BANCO LIGADO AGORA:\n' + (await B.esquema()); } catch (e) {} }
    return s;
  }
  async function perguntar(texto) {
    texto = String(texto || '').trim(); if (!texto && !anexos.length) return;
    if (!conv) conv = novaConv();
    const m = { role: 'user', content: texto || '(veja os arquivos)', anexos: anexos.filter((a) => a.texto).map((a) => ({ nome: a.nome, texto: a.texto })), imagens: anexos.filter((a) => a.imagem).map((a) => a.imagem), t: Date.now() };
    if (!m.imagens.length) delete m.imagens;
    if (conv.msgs.length === 0) conv.titulo = (texto || anexos.map((a) => a.nome).join(', ')).slice(0, 50);
    conv.msgs.push(m); anexos = []; pintarAnexos(); $('#ch-txt').value = ''; ajustar();
    await salvar(); pintar(); listarConvs(); B.salvarNoBanco(conv.id, 'user', m.content);
    const espera = document.createElement('div'); espera.className = 'msg sis'; espera.textContent = '⏳ pensando…'; $('#msgs').appendChild(espera); window.scrollTo(0, document.body.scrollHeight);
    parador = new AbortController(); $('#ch-parar').hidden = false; $('#ch-ir').disabled = true;
    try {
      const msgs = conv.msgs.filter((k) => !k.erro).map((k) => ({ role: k.role, content: k.content + ((k.anexos || []).length ? '\n\n' + k.anexos.map((a) => a.texto).join('\n\n') : ''), imagens: k.imagens }));
      const g = await B.ia.gerar(msgs, await sistema(), { escolha: B.pref.get('iaEscolhida', 'auto'), sinal: parador.signal, aoTentar: (x, f) => { espera.textContent = '⏳ ' + B.PROV[x.prov].ic + ' ' + x.nome + ' pensando…' + (f.length ? ' (' + f.length + ' falhou, passei para a próxima)' : ''); } });
      const ia = B.PROV[g.usou.prov].ic + ' ' + g.usou.nome + (g.falhas.length ? ' · 🔁 depois de ' + g.falhas.length + ' falha(s)' : '');
      conv.msgs.push({ role: 'assistant', content: g.texto, ia, t: Date.now() });
      $('#badge-ia').textContent = B.PROV[g.usou.prov].ic + ' ' + g.usou.nome; $('#ch-st').textContent = g.falhas.length ? '🔁 ' + g.falhas.join(' · ') : '';
      B.salvarNoBanco(conv.id, 'assistant', g.texto, g.usou.nome);
      if (B.pref.get('ler', false)) falar(g.texto);
    } catch (e) { conv.msgs.push({ role: 'assistant', content: e.name === 'AbortError' ? '⏹ Parado.' : '❌ ' + e.message, ia: 'erro', erro: true, t: Date.now() }); }
    finally { parador = null; $('#ch-parar').hidden = true; $('#ch-ir').disabled = false; await salvar(); pintar(); }
  }
  B.chatPerguntar = perguntar;
  $('#ch-ir').onclick = () => perguntar($('#ch-txt').value);
  $('#ch-txt').onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !/Android|iPhone/i.test(navigator.userAgent)) { e.preventDefault(); $('#ch-ir').click(); } };
  const ajustar = () => { const t = $('#ch-txt'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, innerHeight * 0.4) + 'px'; };
  $('#ch-txt').oninput = ajustar;
  $('#ch-parar').onclick = () => { if (parador) parador.abort(); };
  $('#ch-mic').onclick = () => B.ouvir($('#ch-mic'), (t) => { const a = $('#ch-txt'); a.value = (a.value ? a.value + ' ' : '') + t; ajustar(); });
  $('#ch-esq-ver').onclick = async () => { if (!B.bancoLigado()) return B.aviso('Ligue o banco primeiro (🗄 Banco).', 'er'); const s = await B.esquema(); if (!conv) conv = novaConv(); conv.msgs.push({ role: 'assistant', content: '📐 Esquema que a IA está vendo:\n\n```\n' + s + '\n```', ia: '📐 esquema', t: Date.now() }); await salvar(); pintar(); };

  // ── escolher a IA (🔁 Automático = revezamento pela fila) ──
  B.chatIas = () => { const f = B.fila(); const v = B.pref.get('iaEscolhida', 'auto'); $('#ch-ia').innerHTML = '<option value="auto">🔁 Automático (revezamento: ' + f.length + ' na fila)</option>' + f.map((x) => '<option value="' + x.id + '">' + B.PROV[x.prov].ic + ' ' + E(x.nome) + (x.modelo ? ' · ' + E(x.modelo) : '') + '</option>').join(''); $('#ch-ia').value = f.some((x) => x.id === v) ? v : 'auto'; };
  $('#ch-ia').onchange = () => B.pref.set('iaEscolhida', $('#ch-ia').value);

  // ── 🗣 voz natural (Edge pela porta 7790: programa do PC ou voz-francisco.py no Termux). Sem robô. ──
  let tocando = null, idFala = 0;
  const limpar = (t) => String(t).replace(/```[\s\S]*?(```|$)/g, ' (tem um código na tela) ').replace(/https?:\/\/\S+/g, ' link ').replace(/[#*_>`|]/g, ' ').replace(/\s+/g, ' ').trim();
  const pedacos = (t) => { const out = []; let c = ''; (t.match(/[^.!?\n]+[.!?]*\s*/g) || [t]).forEach((p) => { if ((c + p).length > 1200) { if (c.trim()) out.push(c); c = p; } else c += p; }); if (c.trim()) out.push(c); return out; };
  async function falar(texto) {
    const id = ++idFala; calar(false); $('#calar').hidden = false;
    try {
      for (const p of pedacos(limpar(texto))) {
        if (id !== idFala) return;
        const r = await fetch('http://127.0.0.1:7790/falar', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ texto: p, voz: B.pref.get('voz', 'pt-BR-FranciscaNeural') }) });
        if (!r.ok) throw new Error('voz ' + r.status);
        const url = URL.createObjectURL(await r.blob());
        await new Promise((ok) => { tocando = new Audio(url); tocando.onended = ok; tocando.onerror = ok; tocando.play().catch(ok); });
        URL.revokeObjectURL(url);
      }
    } catch (e) { if (id === idFala) B.aviso('🔇 A voz natural não está ligada (programa do PC, ou no Termux: python ~/voz-francisco.py). Não uso voz de robô.', 'er', 6000); }
    if (id === idFala) $('#calar').hidden = true;
  }
  function calar(esconder = true) { idFala++; try { tocando && tocando.pause(); } catch (e) {} if (esconder) $('#calar').hidden = true; }
  B.falar = falar;
  $('#calar').onclick = () => { calar(); B.pref.set('ler', false); pintarVoz(); B.aviso('🔇 Calei e desliguei o "Ler".', 'ok'); };
  const pintarVoz = () => { $('#ch-voz').textContent = B.pref.get('ler', false) ? '🔊 Ler: sim' : '🔊 Ler: não'; };
  $('#ch-voz').onclick = () => { B.pref.set('ler', !B.pref.get('ler', false)); pintarVoz(); };
  pintarVoz();

  B.chatIniciar = async () => { B.chatIas(); const l = await listarConvs(); await abrir(B.pref.get('convAtual', '') || (l[0] && l[0].id)); };
})(window.B);
