# 🧬 Receita para recriar: Banco + Chat IA

_Gerada sem IA, lendo 28 arquivo(s). Serve para remontar este app como HTML modular — com qualquer IA, um arquivo por vez._

## 1. O que é

- **Nome:** Banco + Chat IA
- **Partes de código:** 17 (2 tela, 14 logica, 0 servidor, 0 dados, 1 estilo)
- **Tem servidor (rotas /api):** não — dá para ser só HTML
- **Peças de fora (bibliotecas):** child_process, crypto, electron, fs, http, msedge-tts, net, os, path, pg, ws

## 2. Estrutura modular proposta

```
index.html            ← a página; chama os módulos NA ORDEM
css/app.css           ← o visual
js/00-core.js         ← a "locomotiva": cria window.APP (registrar, guardar, avisar)
js/10-base.js         ← Banco + Chat IA — 00-base.js: ajudantes, preferências, avisos, abas, C (era app/js/00-base.js)
js/15-chaves.js       ← Banco + Chat IA — 10-chaves.js: reconhece a chave, guarda várias, fila (era app/js/10-chaves.js)
js/20-ia.js           ← Banco + Chat IA — 20-ia.js: fala com cada IA + 🔁 revezamento automáti (era app/js/20-ia.js)
js/25-banco.js        ← Banco + Chat IA — 30-banco.js: Neon (direto do celular), Supabase (tok (era app/js/30-banco.js)
js/30-chat.js         ← Banco + Chat IA — 40-chat.js: conversas (salvam sozinhas), arquivos/im (era app/js/40-chat.js)
js/35-inicio.js       ← Banco + Chat IA — 90-inicio.js: liga tudo (era app/js/90-inicio.js)
js/40-reconhecer.js   ← ══════════════════════════════════════ reconhecer.js — v18/11 (fiel ao (era app/lib/reconhecer.js)
js/45-ponte.js        ← Ponte de arquivos do Mini SK — no PC, o próprio programa liga (no celu (era electron/ponte.cjs)
js/50-terminal.js     ← Terminal do computador para o Mini SK — fala o mesmo "idioma" do ttyd  (era electron/terminal.cjs)
js/55-saude.js        ← 🩺 Saúde do computador — para o Mini SK para PC. Mostra, em português  (era electron/saude.cjs)
js/60-voz.js          ← 🗣 voz.cjs — a voz Francisco GRÁTIS, já DENTRO do programa do PC (não  (era electron/voz.cjs)
js/65-preload-nav.js  ← 🌐 o Navegador do Mini SK só pode pedir uma coisa ao programa: abrir a (era electron/preload-nav.cjs)
js/70-preload.js      ← Conta para o Mini SK que ele está no PC (terminal e ponte já ligados p (era electron/preload.cjs)
js/75-app.js          ← Banco + Chat IA — Banco + Chat IA (era app/index.html)
js/80-navegador.js    ← 🌐 Navegador — Mini SK (era electron/navegador.html)
js/99-app.js          ← o último: monta a tela com o que embarcou
```

## 3. As partes, uma por uma

| # | Era | Vira | Tipo | O que faz | Usa |
|---|---|---|---|---|---|
| 1 | `app/js/00-base.js` | `js/10-base.js` | logica | Banco + Chat IA — 00-base.js: ajudantes, preferências, avisos, abas, CONFIRMO, guardar (In | — |
| 2 | `app/js/10-chaves.js` | `js/15-chaves.js` | logica | Banco + Chat IA — 10-chaves.js: reconhece a chave, guarda várias, fila do revezamento, tes | — |
| 3 | `app/js/20-ia.js` | `js/20-ia.js` | logica | Banco + Chat IA — 20-ia.js: fala com cada IA + 🔁 revezamento automático (quando uma falha | — |
| 4 | `app/js/30-banco.js` | `js/25-banco.js` | logica | Banco + Chat IA — 30-banco.js: Neon (direto do celular), Supabase (token pessoal) e qualqu | — |
| 5 | `app/js/40-chat.js` | `js/30-chat.js` | logica | Banco + Chat IA — 40-chat.js: conversas (salvam sozinhas), arquivos/imagens/.zip sem limit | — |
| 6 | `app/js/90-inicio.js` | `js/35-inicio.js` | logica | Banco + Chat IA — 90-inicio.js: liga tudo | — |
| 7 | `app/lib/reconhecer.js` | `js/40-reconhecer.js` | logica | ══════════════════════════════════════ reconhecer.js — v18/11 (fiel ao original) Detecta d | — |
| 8 | `electron/ponte.cjs` | `js/45-ponte.js` | logica | Ponte de arquivos do Mini SK — no PC, o próprio programa liga (no celular, roda no Termux) | — |
| 9 | `electron/terminal.cjs` | `js/50-terminal.js` | logica | Terminal do computador para o Mini SK — fala o mesmo "idioma" do ttyd (o do Termux), então | — |
| 10 | `electron/saude.cjs` | `js/55-saude.js` | logica | 🩺 Saúde do computador — para o Mini SK para PC. Mostra, em português simples: espaço nos  | — |
| 11 | `electron/voz.cjs` | `js/60-voz.js` | logica | 🗣 voz.cjs — a voz Francisco GRÁTIS, já DENTRO do programa do PC (não precisa de Python).  | — |
| 12 | `electron/main.cjs` | css/app.css | logica | Mini SK para PC — abre o Mini SK numa janela própria e liga, por dentro: - o 💻 Terminal d | ponte.cjs, terminal.cjs, saude.cjs, voz.cjs |
| 13 | `electron/preload-nav.cjs` | `js/65-preload-nav.js` | logica | 🌐 o Navegador do Mini SK só pode pedir uma coisa ao programa: abrir a página no navegador | — |
| 14 | `electron/preload.cjs` | `js/70-preload.js` | logica | Conta para o Mini SK que ele está no PC (terminal e ponte já ligados pelo programa) | — |
| 15 | `app/css/estilo.css` | css/app.css | estilo | Banco + Chat IA — estilo (escuro padrão; claro opcional). Sem "esticar" (overscroll) | — |
| 16 | `app/index.html` | `js/75-app.js` | tela | Banco + Chat IA — Banco + Chat IA | manifest.json, estilo.css, reconhecer.js, jszip.min.js |
| 17 | `electron/navegador.html` | `js/80-navegador.js` | tela | 🌐 Navegador — Mini SK | — |

## 4. Montar passo a passo (cada bloco é um pedido pronto: 📋 Copiar → colar na IA)

### Passo 0 — combinar as regras com a IA

```text
Vamos recriar o app "Banco + Chat IA" como HTML MODULAR, que abre pelo index.html, sem servidor e sem nada da Replit.
Regras: (1) index.html chama os arquivos js/ na ordem, antes do </body>; (2) js/00-core.js cria window.APP com APP.registrar(modulo), APP.guardar(chave, valor) em IndexedDB/localStorage e APP.avisar(texto); (3) cada arquivo js/NN-nome.js cuida de UM assunto, começa com (function (APP) { e termina com })(window.APP); (4) js/99-app.js vem por último e monta a tela com os módulos registrados; (5) textos em português do Brasil.
Vou pedir UM arquivo por vez. Responda só com o arquivo completo, sem cortar nada. Primeiro: crie index.html, css/app.css e js/00-core.js.
```

### Passo 1 — `js/10-base.js` (era `app/js/00-base.js`, 57 linhas)

```text
Crie js/10-base.js. Ele faz: Banco + Chat IA — 00-base.js: ajudantes, preferências, avisos, abas, CONFIRMO, guardar (IndexedDB).
No app original ele tinha estas funções/partes: fim.
Ele chamava estes endereços: /proxy/ia, https://corsproxy.io/?. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 2 — `js/15-chaves.js` (era `app/js/10-chaves.js`, 66 linhas)

```text
Crie js/15-chaves.js. Ele faz: Banco + Chat IA — 10-chaves.js: reconhece a chave, guarda várias, fila do revezamento, testa.
No app original ele tinha estas funções/partes: gravar, esconder, pintar, testar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 3 — `js/20-ia.js` (era `app/js/20-ia.js`, 82 linhas)

```text
Crie js/20-ia.js. Ele faz: Banco + Chat IA — 20-ia.js: fala com cada IA + 🔁 revezamento automático (quando uma falha, vai para a próxima).
No app original ele tinha estas funções/partes: erroDe, gemini, openai, claude, chamarUma, gerar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 4 — `js/25-banco.js` (era `app/js/30-banco.js`, 186 linhas)

```text
Crie js/25-banco.js. Ele faz: Banco + Chat IA — 30-banco.js: Neon (direto do celular), Supabase (token pessoal) e qualquer Postgres pelo programa do PC. Ver tabelas, backup, esquema, comando com CONFIRMO, e a IA monta tabelas no formato certo.
No app original ele tinha estas funções/partes: nome, traduzir, ligarNeon, ligarSupabase, ligarPC, mostrarCampos, listar, grade, cel, ver, tudoDe, csv, esquema, rodar, lerJSON, montar.
Ele chamava estes endereços: /banco/sql. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 5 — `js/30-chat.js` (era `app/js/40-chat.js`, 149 linhas)

```text
Crie js/30-chat.js. Ele faz: Banco + Chat IA — 40-chat.js: conversas (salvam sozinhas), arquivos/imagens/.zip sem limite, 🔁 revezamento, ▶ rodar o SQL que a IA sugerir, 📤 mandar a resposta (WhatsApp…), voz natural (Francisca/Francisco) com 🔇 Calar.
No app original ele tinha estas funções/partes: novaConv, listarConvs, salvar, abrir, pintarMsg, pintar, copiar, b64de, lerArquivo, pintarAnexos, sistema, perguntar, ajustar, limpar, pedacos, falar, calar, pintarVoz.
Ele chamava estes endereços: http://127.0.0.1:7790/falar. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 6 — `js/35-inicio.js` (era `app/js/90-inicio.js`, 29 linhas)

```text
Crie js/35-inicio.js. Ele faz: Banco + Chat IA — 90-inicio.js: liga tudo.
No app original ele tinha estas funções/partes: tema.
Ele chamava estes endereços: http://127.0.0.1:7790/ping. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 7 — `js/40-reconhecer.js` (era `app/lib/reconhecer.js`, 400 linhas)

```text
Crie js/40-reconhecer.js. Ele faz: ══════════════════════════════════════ reconhecer.js — v18/11 (fiel ao original) Detecta de qual app são os dados do banco: Meu Chat, SK Jurídico HTML, SK Jurídico 1.7.
No app original ele tinha estas funções/partes: vazio, quando, txtHtml, colunas, parse, deTabelas, detectar, formatoMarkdown.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 8 — `js/45-ponte.js` (era `electron/ponte.cjs`, 81 linhas)

```text
Crie js/45-ponte.js. Ele faz: Ponte de arquivos do Mini SK — no PC, o próprio programa liga (no celular, roda no Termux). Leva o projeto da árvore para ~/minisk/NOME e traz de volta o que o terminal criou (dist, arquivos novos…). Só o próprio celular enxerga (127.0.0.1) e só quem tem o código entra.
No app original ele tinha estas funções/partes: nomeProj, dentro, responder, corpo, andar.
O original usava as bibliotecas http, fs, path, os: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 9 — `js/50-terminal.js` (era `electron/terminal.cjs`, 98 linhas)

```text
Crie js/50-terminal.js. Ele faz: Terminal do computador para o Mini SK — fala o mesmo "idioma" do ttyd (o do Termux), então o painel 📱/💻 do Mini SK funciona sem mudar nada. Cada linha que você digita roda como um comando (cmd no Windows). Ctrl+C para o comando que está rodando. "cd" muda de pasta.
No app original ele tinha estas funções/partes: matar, iniciarTerminal, mandar, curto, prompt, trocarLinha, parar, expandir, rodar, tecla.
O original usava as bibliotecas ws, child_process, path, fs, os: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 10 — `js/55-saude.js` (era `electron/saude.cjs`, 159 linhas)

```text
Crie js/55-saude.js. Ele faz: 🩺 Saúde do computador — para o Mini SK para PC. Mostra, em português simples: espaço nos discos, memória, o que está usando as portas, as peças instaladas (Node, npm, Git, Ollama), o tamanho das pastas do Mini SK e o que dá para limpar. Também faz cópia de segurança (backup) dos projetos para outra pasta / HD externo.
No app original ele tinha estas funções/partes: rodar, tamanho, discos, nomesDosProgramas, portas, versao, analisar, apagarConteudo, limpar, backup, fecharPrograma.
O original usava as bibliotecas child_process, os, fs, path: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 11 — `js/60-voz.js` (era `electron/voz.cjs`, 85 linhas)

```text
Crie js/60-voz.js. Ele faz: 🗣 voz.cjs — a voz Francisco GRÁTIS, já DENTRO do programa do PC (não precisa de Python). Liga sozinha junto com o programa, em http://127.0.0.1:7790 — o mesmo endereço do voz-francisco.py, então os apps (Meu Chat, Assistente Jurídico…) usam igualzinho: ⚙️ → Voz → 🗣 Francisco. Usa a voz do Microsoft Edge (pacote msedge-tts). Precisa de internet. Só aceita pedidos deste PC.
No app original ele tinha estas funções/partes: umAudio, falar, vozes, cabecalhos, json, ligar.
O original usava as bibliotecas http, msedge-tts: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 12 — `js/65-preload-nav.js` (era `electron/preload-nav.cjs`, 4 linhas)

```text
Crie js/65-preload-nav.js. Ele faz: 🌐 o Navegador do Mini SK só pode pedir uma coisa ao programa: abrir a página no navegador do Windows.
O original usava as bibliotecas electron: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 13 — `js/70-preload.js` (era `electron/preload.cjs`, 6 linhas)

```text
Crie js/70-preload.js. Ele faz: Conta para o Mini SK que ele está no PC (terminal e ponte já ligados pelo programa).
No app original ele tinha estas funções/partes: arg.
O original usava as bibliotecas electron: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 14 — `js/75-app.js` (era `app/index.html`, 159 linhas)

```text
Crie js/75-app.js. Ele faz: Banco + Chat IA — Banco + Chat IA.
Ele usa o que já foi criado em: js/40-reconhecer.js, js/10-base.js, js/15-chaves.js, js/20-ia.js, js/25-banco.js, js/30-chat.js, js/35-inicio.js (pelo APP).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 15 — `js/80-navegador.js` (era `electron/navegador.html`, 69 linhas)

```text
Crie js/80-navegador.js. Ele faz: 🌐 Navegador — Mini SK.
No app original ele tinha estas funções/partes: historico, guardar, arrumar, botoes.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 16 — `js/99-app.js` e conferir

```text
Crie js/99-app.js: ele olha APP.modulos e monta o menu/abas com um botão para cada módulo. Depois, me mande o index.html atualizado com todos os <script src="js/…"> na ordem certa: js/00-core.js, js/10-base.js, js/15-chaves.js, js/20-ia.js, js/25-banco.js, js/30-chat.js, js/35-inicio.js, js/40-reconhecer.js, js/45-ponte.js, js/50-terminal.js, js/55-saude.js, js/60-voz.js, js/65-preload-nav.js, js/70-preload.js, js/75-app.js, js/80-navegador.js, js/99-app.js.
```

## 5. Conferir no final

- [ ] Abrir o index.html na prévia: aparece a tela sem erro (▤ console vazio)?
- [ ] Cada botão abre a sua parte?
- [ ] Fechar e abrir de novo: os dados continuam?
- [ ] Nada com "replit", "REPL_", "@workspace" no código (🏗️ Preparar confere).
- [ ] 📱 PWA → deixar instalável; 📦 APK ou 🖥️ .exe.
