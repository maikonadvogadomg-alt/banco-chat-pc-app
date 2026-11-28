/* Banco + Chat IA — 20-ia.js: fala com cada IA + 🔁 revezamento automático (quando uma falha, vai para a próxima) */
(function (B) {
  'use strict';
  const PROV = B.PROV;

  async function erroDe(r, nome) {
    let t = ''; try { t = await r.text(); } catch (e) {}
    let m = t; try { const j = JSON.parse(t); m = (j.error && (j.error.message || j.error)) || j.message || j.erro || t; } catch (e) {}
    m = String(typeof m === 'object' ? JSON.stringify(m) : m).slice(0, 220);
    const dica = r.status === 429 ? ' (limite acabou por agora)' : r.status === 402 ? ' (sem crédito)' : r.status === 401 || r.status === 403 ? ' (chave recusada)' : '';
    const e = new Error(nome + ' ' + r.status + dica + ': ' + m); e.status = r.status; return e;
  }

  // ── Gemini (AIza… e a chave nova AQ.…) ──
  async function gemini(x, msgs, sis, sinal) {
    const contents = msgs.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content || ' ' }].concat((m.imagens || []).map((i) => ({ inline_data: { mime_type: i.mime, data: i.b64 } }))) }));
    const r = await B.buscar('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(x.modelo || 'gemini-2.5-flash') + ':generateContent', { method: 'POST', signal: sinal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': x.chave }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sis }] }, contents }) });
    if (!r.ok) throw await erroDe(r, 'Gemini');
    const j = await r.json(); const c = j.candidates && j.candidates[0];
    const t = c && c.content && (c.content.parts || []).map((p) => p.text || '').join('');
    if (!t) throw new Error('Gemini respondeu vazio' + (c && c.finishReason ? ' (' + c.finishReason + ')' : ''));
    return t;
  }
  // ── as do jeito OpenAI (Groq, Perplexity, OpenRouter, Monica, OpenAI, Grok, Ollama) ──
  async function openai(x, msgs, sis, sinal) {
    const p = PROV[x.prov]; let base = p.base;
    if (x.prov === 'ollama') base = B.pref.get('ollama', 'http://127.0.0.1:11434').replace(/\/+$/, '') + '/v1';
    let m = msgs.map((k) => ({ role: k.role, content: (k.imagens && k.imagens.length) ? [{ type: 'text', text: k.content || ' ' }].concat(k.imagens.map((i) => ({ type: 'image_url', image_url: { url: 'data:' + i.mime + ';base64,' + i.b64 } }))) : (k.content || ' ') }));
    if (x.prov === 'perplexity') { // pergunta e resposta alternadas, começando pela pergunta
      const out = []; m.forEach((k) => { const c = typeof k.content === 'string' ? k.content : k.content[0].text; const u = out[out.length - 1]; if (u && u.role === k.role) u.content += '\n\n' + c; else out.push({ role: k.role, content: c }); });
      if (out.length && out[0].role !== 'user') out.unshift({ role: 'user', content: '(continuação)' }); m = out;
    }
    const h = { 'Content-Type': 'application/json' }; if (x.chave) h.Authorization = 'Bearer ' + x.chave;
    const op = { method: 'POST', signal: sinal, headers: h, body: JSON.stringify({ model: x.modelo || p.modelo, temperature: 0.4, messages: [{ role: 'system', content: sis }].concat(m) }) };
    let r;
    if (x.prov === 'ollama') { try { r = await fetch(base + '/chat/completions', op); } catch (e) { throw new Error('o Ollama não respondeu (está ligado? OLLAMA_ORIGINS="*")'); } }
    else r = await B.buscar(base + '/chat/completions', op);
    if (!r.ok) throw await erroDe(r, p.nome);
    const j = await r.json();
    let t = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content; if (Array.isArray(t)) t = t.map((k) => k.text || '').join('');
    if (!t) throw new Error(p.nome + ' respondeu vazio');
    const fontes = j.citations || (j.search_results || []).map((k) => k.url);
    if (fontes && fontes.length) t += '\n\n**Fontes:**\n' + fontes.map((u, i) => (i + 1) + '. ' + u).join('\n');
    return t;
  }
  // ── Claude ──
  async function claude(x, msgs, sis, sinal) {
    const m = msgs.map((k) => ({ role: k.role, content: (k.imagens && k.imagens.length) ? k.imagens.map((i) => ({ type: 'image', source: { type: 'base64', media_type: i.mime, data: i.b64 } })).concat([{ type: 'text', text: k.content || ' ' }]) : (k.content || ' ') }));
    const r = await B.buscar('https://api.anthropic.com/v1/messages', { method: 'POST', signal: sinal, headers: { 'Content-Type': 'application/json', 'x-api-key': x.chave, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: x.modelo || 'claude-sonnet-5-5', max_tokens: 8000, system: sis, messages: m }) });
    if (!r.ok) throw await erroDe(r, 'Claude');
    const j = await r.json(); return (j.content || []).map((c) => c.text || '').join('');
  }

  function chamarUma(x, msgs, sis, sinal) {
    if (x.prov === 'gemini') return gemini(x, msgs, sis, sinal);
    if (x.prov === 'claude') return claude(x, msgs, sis, sinal);
    return openai(x, msgs, sis, sinal);
  }

  // 🔁 revezamento: "auto" = vai pela fila; ou uma escolhida (id). Se falhar, tenta a próxima.
  async function gerar(msgs, sis, op) {
    op = op || {};
    const f = B.fila(); if (!f.length) throw new Error('Nenhuma IA ainda. Vá em 🔑 Chaves e cole uma chave (ou ponha o Ollama na fila).');
    let ordem = f;
    if (op.escolha && op.escolha !== 'auto') { const i = f.findIndex((x) => x.id === op.escolha); if (i >= 0) ordem = [f[i]].concat(op.revezar === false ? [] : f.filter((_, k) => k !== i)); }
    const falhas = [];
    for (const x of ordem) {
      if (op.sinal && op.sinal.aborted) throw new DOMException('parou', 'AbortError');
      try {
        op.aoTentar && op.aoTentar(x, falhas);
        const t = await chamarUma(x, msgs, sis, op.sinal);
        return { texto: t, usou: x, falhas };
      } catch (e) {
        if (e.name === 'AbortError') throw e;
        falhas.push(PROV[x.prov].ic + ' ' + x.nome + ': ' + e.message);
      }
    }
    const er = new Error('Nenhuma IA da fila respondeu:\n• ' + falhas.join('\n• ')); er.falhas = falhas; throw er;
  }
  B.ia = { chamarUma, gerar };
})(window.B);
