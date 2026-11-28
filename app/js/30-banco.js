/* Banco + Chat IA — 30-banco.js: Neon (direto do celular), Supabase (token pessoal) e qualquer Postgres pelo programa do PC.
   Ver tabelas, backup, esquema, comando com CONFIRMO, e a IA monta tabelas no formato certo. */
(function (B) {
  'use strict';
  const $ = B.$, E = B.esc;
  const CDN = 'https://cdn.jsdelivr.net/npm/@neondatabase/serverless@0.10.4/+esm';
  let q = null, tipo = '', atual = null, pag = 0, POR = 50, ultimas = [];
  const nome = (n) => '"' + String(n).replace(/"/g, '""') + '"';
  const MUDA = /\b(insert|update|delete|drop|alter|truncate|create|grant|revoke|rename|comment|vacuum|reindex)\b/i;
  const PERIGOSO = /\b(drop|delete|truncate|update)\b|\balter\s+table\b[\s\S]*\b(drop|rename|type)\b/i;

  function traduzir(e) {
    const t = String((e && e.message) || e);
    if (/password authentication failed|28P01/i.test(t)) return 'A senha do endereço está errada (copie de novo, com o 👁).';
    if (/does not exist/i.test(t) && /relation|table/i.test(t)) return 'Essa tabela não existe.';
    if (/syntax error/i.test(t)) return 'O comando tem um erro de escrita: ' + t;
    if (/JWT|Unauthorized|401/i.test(t)) return 'Token recusado (confira o token sbp_… do Supabase).';
    if (/Failed to fetch|NetworkError|CORS|bloqueou/i.test(t)) return 'Sem conexão ou bloqueado pelo navegador: ' + t;
    return t;
  }
  B.bancoTraduzir = traduzir;

  // ── os 3 jeitos de ligar ──
  async function ligarNeon(conn) { const m = await import(CDN); const s = m.neon(conn, { disableWarningInBrowsers: true }); return (texto, p) => s(texto, p || []); }
  function ligarSupabase(url, tok) {
    const ref = (String(url).match(/https?:\/\/([a-z0-9]+)\.supabase\.(co|in)/i) || [])[1]; if (!ref) throw new Error('O endereço do projeto deve ser https://xxxx.supabase.co');
    return async (texto, p) => {
      if (p && p.length) texto = texto.replace(/\$(\d+)/g, (_, n) => { const v = p[n - 1]; return v == null ? 'null' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'"; });
      const r = await B.buscar('https://api.supabase.com/v1/projects/' + ref + '/database/query', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: texto }) });
      const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
      if (!r.ok) throw new Error((j && (j.message || j.error)) || ('Supabase ' + r.status + ': ' + t.slice(0, 200)));
      return Array.isArray(j) ? j : [];
    };
  }
  function ligarPC(conn) {
    return async (texto, p) => {
      const r = await fetch('/banco/sql', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ conn, sql: texto, params: p || [] }) });
      const j = await r.json().catch(() => ({ erro: 'resposta estranha do programa' }));
      if (!r.ok || j.erro) throw new Error(j.erro || ('erro ' + r.status)); return j.linhas || [];
    };
  }

  function mostrarCampos() { const t = $('#bd-tipo').value; $('#bd-neon').hidden = t === 'supabase'; $('#bd-supa').hidden = t !== 'supabase'; $('#bd-conn').placeholder = t === 'pc' ? 'postgresql://… (Neon ou Supabase: Project Settings → Database → Connection string)' : 'postgresql://usuario:senha@ep-xxxx.neon.tech/neondb?sslmode=require'; }
  $('#bd-tipo').onchange = mostrarCampos;
  $('#bd-olho').onclick = () => ['#bd-conn', '#bd-supa-tok'].forEach((s) => { const f = $(s); f.type = f.type === 'password' ? 'text' : 'password'; });
  const st = (t, ok) => { const el = $('#bd-st'); el.textContent = t; el.className = 'st ' + (ok === true ? 'ok' : ok === false ? 'er' : ''); };

  $('#bd-ligar').onclick = async () => {
    tipo = $('#bd-tipo').value; st('⏳ Conectando…');
    try {
      if (tipo === 'neon') { const c = $('#bd-conn').value.trim(); if (!/^postgres(ql)?:\/\//i.test(c)) throw new Error('Cole o endereço que começa com postgresql://'); q = await ligarNeon(c); }
      else if (tipo === 'supabase') q = ligarSupabase($('#bd-supa-url').value.trim(), $('#bd-supa-tok').value.trim());
      else { if (!B.noPC()) throw new Error('Esse jeito só funciona dentro do programa do PC.'); q = ligarPC($('#bd-conn').value.trim()); }
      const v = await q('select current_database() as db, version() as v');
      st('🟢 Conectado: banco "' + v[0].db + '" (' + String(v[0].v).split(' ').slice(0, 2).join(' ') + ')', true);
      $('#cab-st').firstChild.textContent = '🟢 ' + v[0].db + ' · ';
      if ($('#bd-lembrar').checked) B.pref.set('banco', { tipo, conn: $('#bd-conn').value.trim(), url: $('#bd-supa-url').value.trim(), tok: $('#bd-supa-tok').value.trim() }); else B.pref.del('banco');
      $('#bd-area').hidden = false; listar(); B.esquemaCache = null;
    } catch (e) { q = null; $('#bd-area').hidden = true; st('🔴 Não conectou: ' + traduzir(e), false); }
  };
  // lembrar (só se você marcou)
  const g = B.pref.get('banco', null);
  if (g) { $('#bd-tipo').value = g.tipo || 'neon'; $('#bd-conn').value = g.conn || ''; $('#bd-supa-url').value = g.url || ''; $('#bd-supa-tok').value = g.tok || ''; $('#bd-lembrar').checked = true; }
  mostrarCampos();

  async function listar() {
    const el = $('#bd-tabs'); el.innerHTML = '<p class="mut">⏳ Lendo as tabelas…</p>';
    try {
      const t = await q("select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by table_name");
      if (!t.length) { el.innerHTML = '<p class="mut">Nenhuma tabela ainda. Peça à IA: "crie uma tabela de clientes…"</p>'; return; }
      const l = []; for (const r of t.slice(0, 80)) { let n = '?'; try { n = (await q('select count(*)::int as n from ' + nome(r.table_name)))[0].n; } catch (e) {} l.push([r.table_name, n]); }
      el.innerHTML = l.map(([n, c]) => '<div class="tab" data-t="' + E(n) + '"><b>' + E(n) + '</b><span class="mut">' + c + ' linha(s) ›</span></div>').join('');
    } catch (e) { el.innerHTML = '<p class="st er">' + E(traduzir(e)) + '</p>'; }
  }
  $('#bd-tabs').onclick = (e) => { const d = e.target.closest('[data-t]'); if (d) { atual = d.dataset.t; pag = 0; ver(); } };
  $('#bd-atual').onclick = () => { B.esquemaCache = null; listar(); };

  function grade(rows) {
    if (!rows || !rows.length) return '<p class="mut" style="padding:8px">(vazio)</p>';
    const cols = Object.keys(rows[0]); const cel = (v) => { if (v == null) return '<span class="mut">—</span>'; if (typeof v === 'object') v = JSON.stringify(v); v = String(v); return E(v.length > 300 ? v.slice(0, 300) + '…' : v); };
    return '<table><tr>' + cols.map((c) => '<th>' + E(c) + '</th>').join('') + '</tr>' + rows.map((r) => '<tr>' + cols.map((c) => '<td>' + cel(r[c]) + '</td>').join('') + '</tr>').join('') + '</table>';
  }
  B.grade = grade;
  async function ver() {
    $('#bd-ver').hidden = false; $('#bd-ver-nome').textContent = '📄 ' + atual; $('#bd-grade').innerHTML = '<p class="mut" style="padding:8px">⏳</p>';
    try {
      const cols = await q("select column_name, data_type from information_schema.columns where table_schema = 'public' and table_name = $1 order by ordinal_position", [atual]);
      $('#bd-cols').textContent = 'Colunas: ' + cols.map((c) => c.column_name + ' (' + c.data_type + ')').join(' · ');
      const sel = cols.length ? cols.map((c) => 'left(' + nome(c.column_name) + '::text, 300) as ' + nome(c.column_name)).join(', ') : '*';
      ultimas = await q('select ' + sel + ' from ' + nome(atual) + ' limit ' + POR + ' offset ' + (pag * POR));
      $('#bd-pag').textContent = 'pág. ' + (pag + 1); $('#bd-grade').innerHTML = grade(ultimas);
    } catch (e) { $('#bd-grade').innerHTML = '<p class="st er" style="padding:8px">' + E(traduzir(e)) + '</p>'; }
  }
  $('#bd-ant').onclick = () => { if (pag > 0) { pag--; ver(); } };
  $('#bd-prox').onclick = () => { if (ultimas.length === POR) { pag++; ver(); } };
  $('#bd-fechar').onclick = () => { $('#bd-ver').hidden = true; };

  // tudo de uma tabela, em pedaços (o Neon recusa resposta gigante)
  async function tudoDe(t, aviso) {
    const out = []; let n = 0, P = 200;
    while (n < 200000) {
      let l; try { l = await q('select * from ' + nome(t) + ' limit ' + P + ' offset ' + n); }
      catch (e) { if (/too large|67108864/i.test(String(e && e.message)) && P > 1) { P = Math.max(1, Math.floor(P / 4)); continue; } throw e; }
      out.push(...l); n += l.length; aviso && aviso(out.length); if (l.length < P) break;
    }
    return out;
  }
  const csv = (rows) => { if (!rows.length) return ''; const cols = Object.keys(rows[0]); const c = (v) => { if (v == null) return ''; if (typeof v === 'object') v = JSON.stringify(v); v = String(v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '﻿' + cols.join(';') + '\n' + rows.map((r) => cols.map((k) => c(r[k])).join(';')).join('\n'); };
  $('#bd-csv').onclick = async () => { try { B.baixar(atual + '.csv', csv(await tudoDe(atual)), 'text/csv;charset=utf-8'); } catch (e) { B.aviso(traduzir(e), 'er'); } };
  $('#bd-json').onclick = async () => { try { B.baixar(atual + '.json', JSON.stringify(await tudoDe(atual), null, 1), 'application/json'); } catch (e) { B.aviso(traduzir(e), 'er'); } };
  $('#bd-backup').onclick = async () => {
    try {
      const t = await q("select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE'");
      const out = { feito: new Date().toISOString(), tabelas: {} };
      for (const r of t) out.tabelas[r.table_name] = await tudoDe(r.table_name, (n) => st('⏳ ' + r.table_name + ': ' + n + ' linha(s)…', true));
      B.baixar('backup-banco-' + B.hoje() + '.json', JSON.stringify(out), 'application/json'); st('🟢 Backup baixado (' + t.length + ' tabela(s)). Guarde no HD.', true);
    } catch (e) { st('🔴 ' + traduzir(e), false); }
  };

  // 📐 esquema: tabelas, colunas, quantas linhas e 1 exemplo — é isso que a IA lê
  async function esquema() {
    if (!q) return '';
    if (B.esquemaCache) return B.esquemaCache;
    const r = await q("select table_name, column_name, data_type, is_nullable, column_default from information_schema.columns where table_schema = 'public' order by table_name, ordinal_position");
    const cols = {}; r.forEach((x) => (cols[x.table_name] = cols[x.table_name] || []).push(x));
    const l = [];
    for (const [t, cs] of Object.entries(cols)) {
      let n = '?', ex = ''; try { n = (await q('select count(*)::int as n from ' + nome(t)))[0].n; } catch (e) {}
      try { const e1 = await q('select ' + cs.map((c) => 'left(' + nome(c.column_name) + '::text, 80) as ' + nome(c.column_name)).join(', ') + ' from ' + nome(t) + ' limit 1'); if (e1[0]) ex = '\n    exemplo: ' + JSON.stringify(e1[0]).slice(0, 400); } catch (e) {}
      l.push('- ' + t + ' [' + n + ' linhas] (' + cs.map((c) => c.column_name + ' ' + c.data_type + (c.is_nullable === 'NO' ? ' not null' : '')).join(', ') + ')' + ex);
    }
    B.esquemaCache = l.length ? 'Banco (' + (tipo === 'supabase' ? 'Supabase' : 'Postgres/Neon') + '), tabelas do schema public:\n' + l.join('\n') : '(o banco ainda não tem tabelas)';
    return B.esquemaCache;
  }
  B.esquema = esquema;
  B.bancoLigado = () => !!q;
  $('#bd-formato').onclick = async () => { try { const s = await esquema(); B.baixar('esquema-do-banco-' + B.hoje() + '.md', '# 📐 Esquema do banco\n\nGerado em ' + new Date().toLocaleString('pt-BR') + '. Mande para a IA antes de pedir mudanças.\n\n' + s + '\n', 'text/markdown;charset=utf-8'); } catch (e) { B.aviso(traduzir(e), 'er'); } };
  $('#bd-ia-tab').onclick = () => { B.abrirAba('chat'); B.chatPerguntar && B.chatPerguntar('Explique, em português simples, para que serve a tabela "' + atual + '", o que é cada coluna e se o formato está bom. Se faltar algo, sugira o comando.'); };

  // ▶ rodar (o que muda pede CONFIRMO)
  async function rodar(texto, alvo) {
    if (!q) { B.aviso('Ligue o banco primeiro (🗄 Banco → Conectar).', 'er'); return { ok: false }; }
    const partes = String(texto).split(/;\s*(?:\n|$)/).map((s) => s.trim()).filter(Boolean);
    if (!partes.length) return { ok: false, erro: 'comando vazio' };
    const muda = partes.some((p) => MUDA.test(p)), perigo = PERIGOSO.test(texto);
    // criar tabela/campo "if not exists" não apaga nada: só o que apaga/troca pede CONFIRMO
    if ((perigo || (muda && !/^\s*(create\s+(table|index)\s+if\s+not\s+exists|alter\s+table\s+\S+\s+add\s+column\s+if\s+not\s+exists|insert)\b/i.test(partes.join('\n')))) && !(await B.confirmar(texto))) { alvo && (alvo.innerHTML = '<p class="mut">Cancelado. Nada mudou.</p>'); return { ok: false, cancelado: true }; }
    alvo && (alvo.innerHTML = '<p class="mut">⏳</p>');
    try {
      let ult = []; for (const p of partes) ult = await q(p);
      alvo && (alvo.innerHTML = Array.isArray(ult) && ult.length ? grade(ult) : '<p class="st ok" style="padding:8px">✅ Feito.</p>');
      if (muda) { B.esquemaCache = null; listar(); }
      return { ok: true, linhas: ult };
    } catch (e) { alvo && (alvo.innerHTML = '<p class="st er" style="padding:8px">' + E(traduzir(e)) + '</p>'); return { ok: false, erro: String(e.message || e) }; }
  }
  B.rodarSQL = rodar;
  $('#bd-rodar').onclick = () => rodar($('#bd-sql').value, $('#bd-res'));

  // 🤖 a IA monta o comando no formato certo
  B.REGRAS_SQL = 'Regras do banco (PostgreSQL):\n- Tabela nova: "create table if not exists", com "id bigserial primary key" e "criado timestamptz not null default now()".\n- Campo novo: "alter table ... add column if not exists ...".\n- Nomes em português, minúsculos, sem acento, com _ (ex.: data_audiencia). Datas em timestamptz ou date; dinheiro numeric(12,2); coisas variadas em jsonb.\n- ANTES de criar, veja se já existe tabela igual ou parecida: se existir, use ela ou só acrescente o campo. Nunca crie duplicada.\n- Siga o jeito das tabelas que já existem (use os exemplos).\n- Nunca mexa em tabelas do sistema nem em senhas/usuários. Não apague nada sem o usuário pedir claramente.';
  const SIS = 'Você é o ajudante de BANCO DE DADOS de um advogado que NÃO sabe programar e NÃO lê inglês.\nResponda SOMENTE com JSON: {"explicacao":"em português simples, 1 a 4 frases","sql":"o comando (vários separados por ; e quebra de linha)","perigo":false}\n"perigo": true se apaga, zera ou troca dados.\n' + B.REGRAS_SQL + '\nSe não der para fazer, "sql": "" e explique.';
  const lerJSON = (t) => { t = String(t || '').replace(/```(?:json)?/gi, ''); const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('A IA não respondeu no formato certo. Tente de novo.'); const j = JSON.parse(t.slice(a, b + 1)); return { explicacao: String(j.explicacao || ''), sql: String(j.sql || '').trim(), perigo: !!j.perigo }; };
  async function montar(pedido, erroAnt) {
    const box = $('#bd-resp');
    if (!q) { box.innerHTML = '<p class="st er">Conecte primeiro.</p>'; return; }
    pedido = String(pedido || '').trim(); if (!pedido) { box.innerHTML = '<p class="st er">Escreva (ou fale) o que você quer.</p>'; return; }
    box.innerHTML = '<p class="mut">⏳ Lendo as tabelas e pedindo à IA…</p>';
    try {
      let msg = 'Tabelas que já existem:\n' + (await esquema()) + '\n\nPedido: ' + pedido;
      if (erroAnt) msg += '\n\nO comando anterior deu ERRO:\n' + erroAnt.sql + '\nErro: ' + erroAnt.erro + '\nCorrija.';
      const g = await B.ia.gerar([{ role: 'user', content: msg }], SIS, { escolha: B.pref.get('iaEscolhida', 'auto') });
      const r = lerJSON(g.texto), perigo = r.perigo || PERIGOSO.test(r.sql);
      box.innerHTML = '<div class="card"><p class="mut">Respondeu: ' + E(B.PROV[g.usou.prov].ic + ' ' + g.usou.nome) + '</p><p><b>🧠 O que vai acontecer:</b> ' + E(r.explicacao) + '</p>' +
        (r.sql ? (perigo ? '<p class="st er">✋ Este comando APAGA ou MUDA dados: vai pedir CONFIRMO.</p>' : '<p class="st ok">🛡 Não apaga nada.</p>') + '<textarea id="bd-ia-sql" spellcheck="false">' + E(r.sql) + '</textarea><div class="linha"><button class="p" id="bd-ia-rodar">▶ Rodar</button><button id="bd-ia-outra">🔁 De outro jeito</button></div><div id="bd-ia-fim"></div>' : '') + '</div>';
      const bR = $('#bd-ia-rodar'); if (bR) bR.onclick = async () => { const t = $('#bd-ia-sql').value; const res = await rodar(t, $('#bd-ia-fim')); if (!res.ok && res.erro) $('#bd-ia-fim').insertAdjacentHTML('beforeend', '<button id="bd-ia-corr">🤖 Pedir para a IA corrigir</button>'), ($('#bd-ia-corr').onclick = () => montar(pedido, { sql: t, erro: res.erro })); };
      const bO = $('#bd-ia-outra'); if (bO) bO.onclick = () => montar(pedido + '\n(Faça de outro jeito, mais simples.)');
    } catch (e) { box.innerHTML = '<p class="st er">⚠ ' + E(e.message) + '</p>'; }
  }
  $('#bd-montar').onclick = () => montar($('#bd-pedido').value);
  $('#bd-mic').onclick = () => B.ouvir($('#bd-mic'), (t) => { const a = $('#bd-pedido'); a.value = (a.value ? a.value + ' ' : '') + t; });

  // 💾 histórico do chat no banco (opcional)
  B.criarHistorico = () => rodar('create table if not exists chat_historico (id bigserial primary key, conversa text not null, papel text not null, texto text, ia text, criado timestamptz not null default now())', $('#cf-hist-st'));
  B.salvarNoBanco = async (conversa, papel, texto, ia) => { if (!q || !B.pref.get('salvarBanco', false)) return; try { await q('insert into chat_historico (conversa, papel, texto, ia) values ($1, $2, $3, $4)', [conversa, papel, texto, ia || '']); } catch (e) { B.aviso('Não guardei no banco: ' + traduzir(e) + ' (crie a tabela em ⚙️ Config)', 'er'); } };
})(window.B);
