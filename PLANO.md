# 📋 Plano do projeto: banco-chat-pc

_Gerado em 28/11/2026, 02:31:31 — sem IA, lendo os arquivos._

## 📊 Visão geral
| Item | Valor |
|---|---|
| Arquivos | 28 |
| Linhas | 2.288 |
| Telas/páginas | 2 |
| Rotas do backend | 0 |
| Chamadas do app | 2 |
| Tabelas do banco | 0 |
| Variáveis de ambiente | 6 |

**Linguagens:** JavaScript (16), Imagem (2), HTML (2), JSON (2), Markdown (2), YAML (1), CSS (1), Imagem SVG (1), Outros (1)

## 💡 O que fazer (em ordem)
1. 🧹 Tirar a Replit de 1 arquivo(s) (🏗️ Preparar → Fazer tudo)
2. 🔐 Criar um .env.example com: DADOS_EM, LOCALAPPDATA, PONTE_BASE, PONTE_CODIGO, PONTE_PORTA, TESTE_SAIR (os valores você coloca no servidor, nunca no código)
3. 📝 Criar um README.md explicando como rodar
4. 🚫 Criar .gitignore (não mandar node_modules ao GitHub)

## 🚀 Por onde começa
- `app/index.html`

## ⌨️ Comandos (package.json)
| Pasta | Comando | O que roda |
|---|---|---|
| . | `npm run programa` | `electron .` |
| . | `npm run exe` | `electron-builder --win nsis portable --x64 --publish never` |

## 📱 Telas e páginas
| Endereço | Arquivo |
|---|---|
| `app/index.html` | app/index.html |
| `electron/navegador.html` | electron/navegador.html |

## 🖥️ Rotas do backend
_Nenhum encontrado._

## 📡 O que o app pede ao servidor
| Método | Endereço | Onde |
|---|---|---|
| GET | `/proxy/ia` | app/js/00-base.js |
| POST | `/banco/sql` | app/js/30-banco.js |

## 🔌 O que falta no backend
✅ Tudo que o app chama tem rota no projeto (ou o app não usa servidor).

## 🗄️ Banco de dados
_Nenhuma tabela encontrada._

## 🔐 Variáveis de ambiente (configurar no servidor)
- `DADOS_EM`
- `LOCALAPPDATA`
- `PONTE_BASE`
- `PONTE_CODIGO`
- `PONTE_PORTA`
- `TESTE_SAIR`

_Só os nomes. Os valores (chaves, senhas) nunca vão no código nem no GitHub._

## 🤖 IA usada
- api.groq.com
- openrouter.ai
- api.openai.com
- generativelanguage.googleapis.com
- api.anthropic.com

## 🌐 Serviços de fora que ele acessa
- api.anthropic.com
- api.groq.com
- api.openai.com
- api.perplexity.ai
- api.supabase.com
- api.x.ai
- cdn.jsdelivr.net
- corsproxy.io
- generativelanguage.googleapis.com
- github.com
- openapi.monica.im
- openrouter.ai
- raw.github.com
- stuartk.com
- stuk.github.io
- xxxx.supabase.co

## 📦 Peças principais (dependências)
`msedge-tts` · `pg` · `ws`

## 🧹 Arquivos com coisa da Replit
- app/lib/reconhecer.js

## 🔁 Roteiro para recriar fora da Replit
1. Importar o projeto no Mini SK e tocar em 🏗️ Preparar → ✅ Fazer tudo (tira a Replit, cria os arquivos que faltam).
2. Não tem backend: o site sozinho basta (Netlify ou GitHub Pages).
3. Variáveis: cadastrar 6 variável(is) no servidor (lista acima).
4. Testar a prévia; se der erro, 🤖 Mandar os erros para a IA.
5. App: 📲 Instalável (PWA), 📦 APK ou 🖥️ Desktop (.exe) pelo 🏗️ Preparar.

## 🌳 Árvore de arquivos
```
├─ 📁 .github/
│  └─ 📁 workflows/
│     └─ programa-exe.yml
├─ 📁 app/
│  ├─ 📁 css/
│  │  └─ estilo.css
│  ├─ 📁 icones/
│  │  └─ icone.svg
│  ├─ 📁 icons/
│  │  ├─ icon-192.png
│  │  └─ icon-512.png
│  ├─ 📁 js/
│  │  ├─ 00-base.js
│  │  ├─ 10-chaves.js
│  │  ├─ 20-ia.js
│  │  ├─ 30-banco.js
│  │  ├─ 40-chat.js
│  │  └─ 90-inicio.js
│  ├─ 📁 lib/
│  │  ├─ jszip.min.js
│  │  └─ reconhecer.js
│  ├─ index.html
│  ├─ manifest.json
│  └─ sw.js
├─ 📁 electron/
│  ├─ instalar.nsh
│  ├─ main.cjs
│  ├─ navegador.html
│  ├─ ponte.cjs
│  ├─ preload-nav.cjs
│  ├─ preload.cjs
│  ├─ saude.cjs
│  ├─ terminal.cjs
│  └─ voz.cjs
├─ LEIA-ME.md
├─ package.json
└─ PLANO.md
```
