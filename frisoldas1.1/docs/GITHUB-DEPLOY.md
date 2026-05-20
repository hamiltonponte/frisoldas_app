# GitHub como ponte (app PWA + painel)

O repositório GitHub centraliza **código**, **deploy** e **backups** do Frisoldas 1.1.

## O que fica no GitHub

| Item | Pasta / arquivo |
|------|------------------|
| App PWA (cliente) | `src/`, `public/` |
| Painel admin | `src/pages/Painel.jsx`, `src/components/painel/` |
| API + banco | `server/` |

## Dados em produção (não vão no Git)

- Banco SQLite: `server/data/frisoldas.db`
- Uploads: `server/uploads/`

Use backup periódico (workflow `backup-db.yml`) ou cópia manual do arquivo `.db`.

## Deploy sugerido

1. Push na branch `main` dispara build do frontend (`npm run build`).
2. Servidor Node (`server/index.js`) serve `dist/` + API no mesmo host.
3. Painel: `https://seu-dominio.com/painel`

## Variáveis no GitHub (Secrets)

- `JWT_SECRET`
- `ADMIN_PASSWORD`
- `HOST` / credenciais SSH se deploy por Actions

## Fluxo cliente → banco → painel

1. Cliente cadastra (nome, e-mail, WhatsApp) → `POST /api/clientes` → SQLite `clientes`.
2. Consulta → atendimento em `atendimentos` + avaliação em `avaliacoes`.
3. Painel lê as mesmas tabelas via `/api/admin/*`.

Tudo passa pela **API própria**; o GitHub não substitui o banco, apenas versiona e publica o sistema.
