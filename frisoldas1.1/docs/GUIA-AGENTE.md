# Guia do agente — Frisoldas 1.1

Documentação para agentes trabalharem em **`frisoldas1.1/`** sem quebrar o app.

**Produto:** PWA da Frisoldas Autopeças (promoções, consulta WhatsApp, carrinho, painel admin).

**Backend:** API Express + SQLite em `server/`. Cliente HTTP: `src/api/frisoldasApi.js`.

---

## Regras obrigatórias

1. **Não simular** — não inventar respostas de API como se fossem reais.
2. **Escopo mínimo** — só o que o usuário pediu.
3. **Não mudar chaves `localStorage`** (`frisoldas_*`) sem migração.
4. **UI em português (BR)** nas telas do cliente.
5. **Testar** com `npm run dev` e `npm run build` quando possível.
6. **Commits** — só se o usuário pedir.

---

## Comandos

```bash
cd frisoldas1.1
npm install
cd server && npm install && cd ..
npm run dev    # API :3001 + Vite :5173
npm run build
```

Variáveis: `server/.env` (`JWT_SECRET`, `ADMIN_PASSWORD`, etc.). Não versionar `.env`.

---

## Estrutura

```
frisoldas1.1/
├── server/           # index.js, db.js, services/
├── src/
│   ├── api/frisoldasApi.js
│   ├── pages/        # Home, Consultar, Painel, …
│   ├── components/
│   └── lib/          # clienteStorage, carrinho, AuthContext
└── public/
```

---

## Rotas principais

| Rota | Arquivo |
|------|---------|
| `/` | `pages/Home.jsx` |
| `/consultar` | `pages/Consultar.jsx` |
| `/promocoes` | `pages/Promocoes.jsx` |
| `/pintura` | `pages/Pintura.jsx` |
| `/minha-conta` | `pages/MinhaConta.jsx` |
| `/painel` | `pages/Painel.jsx` |
| `/avaliar/:token` | `pages/Avaliar.jsx` |

Layout: `components/layout/AppLayout.jsx` (cadastro obrigatório, avaliação pendente, carrinho).

---

## API (resumo)

- Entidades: `api.entities.Vendedor`, `Promocao`, `Curiosidade`, `Atendimento`, `Cliente`, …
- Cliente: `api.cliente.*` (histórico, avaliação pendente)
- Admin: `api.admin.*` (JWT separado em `frisoldas_admin_token`)
- Upload: `api.integrations.Core.UploadFile`

Banco SQLite: `server/data/frisoldas.db` (ignorado no Git).

---

## Fluxos críticos

### Cadastro
Modal global → `POST /api/clientes` + `localStorage` (`frisoldas_cliente`). ID do cliente derivado do telefone.

### Consultar
1. Modal veículo (modelo, motorização, ano)
2. Lista vendedores
3. Avisos (5 dias + avaliação)
4. WhatsApp com mensagem pronta + `Atendimento.create`
5. Ao voltar ao app → avaliação obrigatória

### Painel `/painel`
Login admin; CRUD vendedores, promoções, curiosidades, clientes, dashboard.

---

## Não remover sem substituir

- `server/` e `frisoldasApi.js`
- `clienteStorage.js`, `AppLayout` + `CadastroModal`
- Proxy Vite `/api` → `localhost:3001` em `vite.config.js`

---

## Checklist antes de entregar

- [ ] Escopo limitado ao pedido
- [ ] `npm run build` ok
- [ ] Sem secrets no commit
- [ ] Textos do cliente em PT-BR
