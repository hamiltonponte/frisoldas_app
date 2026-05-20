# Guia do agente — App Frisoldas

Documentação oficial para agentes de IA (Cursor e similares) trabalharem neste repositório **sem quebrar o app**, **sem inventar funcionalidades** e **sem simular** APIs, dados ou comportamentos.

**Produto:** PWA/mobile-first da **Frisoldas Autopeças** (autopeças, tintas, consulta via WhatsApp, promoções, carrinho).

**Proprietário do código de interface:** equipe Frisoldas.  
**Backend atual:** ainda hospedado na plataforma Base44 (SDK + API). Ver seção [Dependências críticas](#dependências-críticas-não-remover-sem-plano).

---

## Regras obrigatórias para qualquer agente

1. **Não simular** — Nunca inventar respostas de API, mocks permanentes ou dados fictícios apresentados como reais. Se não puder executar/testar, diga explicitamente.
2. **Não expandir escopo** — Só implementar o que o usuário pediu. Não refatorar arquivos não relacionados, não “limpar” UI genérica shadcn, não adicionar features não solicitadas.
3. **Não remover infraestrutura crítica** sem plano de migração aprovado pelo usuário (lista na seção de dependências).
4. **Não alterar schemas de entidade** em `base44/entities/*.jsonc` sem alinhar com o backend; campos obrigatórios e enums quebram create/update.
5. **Não mudar chaves de `localStorage`** (`frisoldas_*`, `base44_*`) sem migração — usuários perdem carrinho, cadastro local ou sessão.
6. **Manter idioma da UI** em português (BR) nas telas voltadas ao cliente; textos em inglês em `PageNotFound` / `UserNotRegisteredError` são legado — traduzir só se o usuário pedir.
7. **Testar de verdade** quando possível: `npm install`, `npm run dev`, `npm run build`. Reportar erros reais do terminal, não suposições.
8. **Commits** — Só criar commit se o usuário pedir explicitamente.

---

## Stack e comandos

| Item | Valor |
|------|--------|
| Framework UI | React 18 + Vite 6 |
| Roteamento | `react-router-dom` v6 |
| Estilo | Tailwind CSS 3 + shadcn/ui (`src/components/ui/`) |
| Estado servidor | `@tanstack/react-query` (uso pontual) |
| Alias de import | `@/*` → `src/*` (`jsconfig.json`) |

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # produção → dist/
npm run lint
npm run preview
```

### Variáveis de ambiente (`.env.local`, não versionado)

O app **não funciona em produção/dev completo** sem conexão ao backend configurado:

```env
VITE_BASE44_APP_ID=<id do app no backend>
VITE_BASE44_APP_BASE_URL=<URL base da API/app>
# opcional:
VITE_BASE44_FUNCTIONS_VERSION=<versão de funções, se usada>
```

Os nomes `VITE_BASE44_*` são do SDK atual — renomear exige alterar `src/lib/app-params.js` e o client; **não fazer só por cosmética**.

Parâmetros também podem vir da URL/query (`app_id`, `access_token`, `app_base_url`) e são persistidos em `localStorage` com prefixo `base44_` (ver `app-params.js`).

---

## Arquitetura do repositório

```
frisoldas-base44/
├── base44/                    # Schemas de entidades + config do app no backend
│   ├── .app.jsonc             # ID do app na plataforma (sensível)
│   ├── config.jsonc           # Nome do app + comandos de build para deploy
│   └── entities/*.jsonc       # Modelo de dados (Vendedor, Promocao, …)
├── docs/
│   └── GUIA-AGENTE.md         # Este arquivo
├── public/manifest.json       # PWA
├── src/
│   ├── api/base44Client.js    # Cliente SDK (ponto único de acesso ao backend)
│   ├── lib/
│   │   ├── AuthContext.jsx    # Auth global + public settings
│   │   ├── app-params.js      # appId, token, URLs
│   │   ├── carrinho.js        # Carrinho em localStorage
│   │   └── clienteStorage.js  # Cadastro rápido em localStorage
│   ├── pages/                 # Rotas principais
│   ├── components/            # UI de negócio + layout
│   └── App.jsx                # Rotas + AuthProvider
├── vite.config.js             # Plugin do backend + React
└── package.json
```

### Fluxo de inicialização

```mermaid
flowchart TD
  main[main.jsx] --> App[App.jsx]
  App --> Auth[AuthProvider]
  Auth --> PublicSettings["GET /api/apps/public/.../public-settings"]
  PublicSettings -->|token presente| Me[base44.auth.me]
  App --> Router[React Router]
  Router --> Pages[Home, Consultar, ...]
```

- `requiresAuth: false` no client (`base44Client.js`) — rotas públicas funcionam sem login.
- Login é necessário para **Minha Conta** (histórico) e **Admin** (`role === "admin"`).
- Cadastro inicial do visitante é **local** (`CadastroModal` → `clienteStorage`), não usa entidade `Cliente` no backend.

---

## Rotas

| Rota | Arquivo | Descrição |
|------|---------|-----------|
| `/` | `pages/Home.jsx` | Destaques, curiosidades, carrossel |
| `/consultar` | `pages/Consultar.jsx` | Fluxo consulta → vendedor → WhatsApp |
| `/promocoes` | `pages/Promocoes.jsx` | Lista promoções ativas |
| `/pintura` | `pages/Pintura.jsx` | Promoções categoria `pintura` |
| `/minha-conta` | `pages/MinhaConta.jsx` | Perfil + histórico (auth) |
| `/admin` | `pages/Admin.jsx` | CRUD vendedores, promoções, curiosidades (admin) |
| `*` | `lib/PageNotFound.jsx` | 404 |

Layout comum: `components/layout/AppLayout.jsx` (nav inferior + carrinho + modal cadastro).

---

## Modelo de dados (backend)

Definições em `base44/entities/`. O código usa estas entidades via `base44.entities.<Nome>`:

### Vendedor
- Campos: `nome`, `whatsapp`, `foto_url`, `especialidade`, `atendimentos_pendentes`, `tempo_medio_resposta`, `ativo`, `avaliacao`
- RLS: leitura pública só `ativo: true`; escrita admin
- Usado em: Consultar, CarrinhoDrawer, Admin, avaliações

### Promocao
- Campos: `titulo`, `descricao`, `codigo`, `preco_de`, `preco_por`, `imagem_url`, `categoria`, `ativa`, `destaque`
- Categorias: `autopecas`, `pintura`, `lanternagem`, `baterias`, `acessorios`, `estetica`
- Usado em: Home, Promocoes, Pintura, Admin, carrinho (itens adicionados da UI)

### Curiosidade
- Campos: `titulo`, `conteudo`, `tipo`, `imagem_url`, `ativa`
- Tipos: `curiosidade`, `novidade`, `dica`, `promocao_dia`
- Home usa fallback local se API falhar

### Atendimento
- Registra consultas e pedidos do carrinho
- Campos importantes: `cliente_*`, `vendedor_id`, `tipo` (`orcamento`|`compra`), `modalidade_entrega`, `mensagem`, `itens_carrinho`, `fotos_urls`, `status`, `avaliado`
- **Sem RLS definido no jsonc** — comportamento depende da config no backend

### Avaliacao
- Pós-atendimento; recalcula média do vendedor

### User (extensão do usuário autenticado)
- Campo extra: `role` (`admin` | `user`)
- Admin depende de `user.role === "admin"`

### Cliente (entidade)
- **Definida no schema mas NÃO usada no código** — dados de visitante ficam em `localStorage` (`frisoldas_cliente`). Pode ser removida do backend só após decisão explícita; não afeta o app hoje.

---

## Mapa de uso da API (SDK)

Arquivo central: `src/api/base44Client.js` — export `base44`.

| Área | Chamadas |
|------|----------|
| **Auth** | `me()`, `logout()`, `redirectToLogin()`, `updateMe()` |
| **Vendedor** | `filter`, `list`, `create`, `update`, `delete` |
| **Promocao** | `filter`, `list`, `create`, `update`, `delete` |
| **Curiosidade** | `filter`, `list`, `create`, `update`, `delete` |
| **Atendimento** | `create`, `filter`, `update` |
| **Avaliacao** | `create`, `filter` |
| **Integrações Core** | `UploadFile`, `TranscribeAudio`, `InvokeLLM` — só em `Consultar.jsx` (áudio/foto/organizar lista) |

Padrão de listagem: `base44.entities.X.filter(criteria, sortField, limit)` ou `.list(sort, limit)`.

Erros frequentemente engolidos com `.catch(() => {})` — ao debugar, remover temporariamente ou logar `console.error` **somente se o usuário pedir diagnóstico**.

---

## Estado local (sem backend)

| Chave | Módulo | Conteúdo |
|-------|--------|----------|
| `frisoldas_cliente` | `clienteStorage.js` | nome, email, whatsapp, endereco |
| `frisoldas_carrinho` | `carrinho.js` | itens com quantidade |
| `base44_*` | `app-params.js` | appId, token, URLs |

Evento customizado: `carrinho_updated` (atualiza badge do carrinho).

---

## Fluxos de negócio críticos

### Consultar peça (`/consultar`)
1. Cadastro inline (nome, WhatsApp, veículo opcional)
2. Lista vendedores ativos (ordenados no cliente)
3. Tipo: orçamento ou compra
4. Mensagem + opcional áudio (transcrição + LLM) e fotos (upload)
5. `Atendimento.create` + incrementa `atendimentos_pendentes` do vendedor
6. Abre WhatsApp com mensagem formatada
7. Modal de avaliação opcional

**Não remover** integrações Core sem substituir upload/transcrição/LLM — o botão de áudio deixa de funcionar.

### Carrinho (`CarrinhoDrawer`)
- Itens só em localStorage até envio
- Cria `Atendimento` tipo `compra` e abre WhatsApp

### Admin (`/admin`)
- Verifica `base44.auth.me()` e `role === "admin"`
- CRUD nas três entidades; não há UI para Atendimento/Avaliacao

### Autenticação global (`AuthContext`)
- Busca `public-settings` via proxy Vite (`/api/apps/public/...`)
- Erros: `auth_required`, `user_not_registered` → telas específicas / redirect login

---

## UI e design

- Cores de marca: `frisblue`, `frisgold`, classe `frisoldas-gradient` (`index.css` / `tailwind.config.js`)
- Logo externa: `frisoldas.com.br` (URLs em `index.html`, `App.jsx`, manifest)
- Componentes shadcn em `src/components/ui/` — **não editar em massa**; são biblioteca compartilhada
- Ícones: `lucide-react`

---

## Dependências críticas (NÃO remover sem plano)

Remover qualquer item abaixo **quebra o app** até existir backend alternativo equivalente.

| Item | Função | Se remover |
|------|--------|------------|
| `@base44/sdk` | Cliente HTTP, entidades, auth, integrações | **App para de falar com API** |
| `@base44/vite-plugin` | Proxy `/api`, HMR, bridge dev | **Dev/build sem API**; rotas `/api` falham |
| `src/api/base44Client.js` | Instância do client | Substituir por outro client com mesma interface |
| `src/lib/app-params.js` + env `VITE_BASE44_*` | Identificação do app | Sem appId/URL → sem dados |
| `base44/.app.jsonc` | ID do app (`6a0a587088941b31d6177820`) | Deploy/sync com backend; dev pode usar só `.env` |
| `base44/entities/*.jsonc` | Contrato de dados + RLS | Dessincronia com backend; migrações perigosas |
| `base44/config.jsonc` | Metadados de build/deploy na plataforma | Pode afetar pipeline de hospedagem atual |
| Todas as importações `base44` nos `.jsx` listados no grep | Operações reais | Telas vazias ou erros |
| `base44.integrations.Core.*` | Upload, STT, LLM em Consultar | Áudio/fotos inteligentes param |
| `AuthContext` + endpoints `public-settings` | Boot e erros de registro | Tela de loading/erro incorreta |

### Pode renomear/remover com baixo risco (cosmético)

- Texto do `README.md` (links Base44.com) — **já deve refletir Frisoldas**
- `package.json` → `"name": "base44-app"` (só nome npm)
- Comentários “Base44 App Configuration” em `.app.jsonc`
- Entidade `Cliente.jsonc` no repo (**não usada no front**; dados no backend órfãos se existirem)
- Mensagens em inglês em 404 / usuário não registrado
- Flags do plugin em `vite.config.js`: `analyticsTracker`, `visualEditAgent`, `navigationNotifier`, `hmrNotifier` — só afetam ferramentas de edição/analytics do builder, **não a lógica do app** (confirmar com usuário antes de desligar)

### Renomear “base44” no código (médio risco)

Renomear export `base44` → `api` exige tocar **todos** os arquivos que importam. Renomear pasta `base44/` exige verificar se o vite-plugin espera esse caminho (padrão da plataforma). **Só fazer com tarefa explícita de migração.**

---

## Plano futuro: independência do backend (referência)

Quando o proprietário quiser sair da plataforma Base44:

1. Definir novo backend (REST/GraphQL) com mesmas entidades e auth.
2. Implementar novo `src/api/client.js` mantendo assinaturas usadas nas pages.
3. Substituir integrações (upload, STT, LLM) por serviços próprios.
4. Migrar dados exportados do backend atual.
5. Remover `@base44/*`, plugin Vite, pasta `base44/`, variáveis `VITE_BASE44_*`.
6. `npm run build` + teste E2E manual dos fluxos da tabela de rotas.

**Nenhum agente deve executar esse plano inteiro sem aprovação passo a passo.**

---

## Checklist antes de entregar alteração

- [ ] Escopo limitado ao pedido
- [ ] `npm run build` sem erros (se ambiente tiver dependências instaladas)
- [ ] Nenhum secret commitado (`.env`, `.app.jsonc` com ID — ver `.gitignore`)
- [ ] Entidades/schemas não alterados sem pedido
- [ ] Textos de usuário em PT-BR quando aplicável
- [ ] Documentar breaking changes se mexeu em API ou storage

---

## Referência rápida de arquivos que tocam no backend

```
src/api/base44Client.js
src/lib/AuthContext.jsx
src/lib/app-params.js
src/pages/Home.jsx
src/pages/Consultar.jsx
src/pages/Promocoes.jsx
src/pages/Pintura.jsx
src/pages/MinhaConta.jsx
src/pages/Admin.jsx
src/lib/PageNotFound.jsx
src/components/carrinho/CarrinhoDrawer.jsx
src/components/avaliacao/AvaliacaoModal.jsx
vite.config.js
```

---

*Última revisão: documentação gerada a partir da leitura integral do repositório Frisoldas.*
