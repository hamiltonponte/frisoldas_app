# Frisoldas 1.1 — PWA independente

Versão **100% independente do Base44**: mesmo app da loja (promoções, consulta WhatsApp, carrinho, admin) com **API própria** (Node.js + SQLite).

## Estrutura

```
frisoldas1.1/
├── server/          # API REST + banco SQLite + uploads
├── src/             # Frontend React (PWA)
└── public/
```

## Desenvolvimento

```bash
cd frisoldas1.1
npm install
cd server && npm install && cd ..

# Terminal único (API + Vite):
npm run dev
```

- App: http://localhost:5173  
- API: http://localhost:3001  

## Produção

```bash
npm run build
cd server && npm install --production
# Configure server/.env (JWT_SECRET, ADMIN_PASSWORD)
npm run start   # na pasta server, ou npm start na raiz após build
```

O servidor em produção serve o PWA (`dist/`) e a API no mesmo host.

## Painel administrativo (`/painel`)

Na primeira execução o banco é criado com:

| Campo | Padrão |
|--------|--------|
| **Usuário** | `admin` (`ADMIN_USERNAME` no `.env`) |
| **Senha** | `admin123` (`ADMIN_PASSWORD` — altere em produção) |

No painel, aba **Conta**, o administrador pode:

- Alterar **usuário**, **senha** e nome (exige senha atual)
- Cadastrar até **5 usuários adicionais** do painel (máximo **6** no total)

## Cadastro de clientes

Modal com **nome, e-mail e WhatsApp**. O ID no banco é gerado pelo telefone (`c1234_22999999999`, usando os 4 últimos dígitos + número completo para evitar duplicatas). Dados em `server/data/frisoldas.db`.

## Consulta simplificada

1. Cliente informa veículo (modelo, motorização, ano).
2. Escolhe consultor → avisos (5 dias + avaliação).
3. Abre WhatsApp com mensagem pronta.
4. Ao voltar ao app, avalia o último atendimento.

## GitHub (deploy e painel)

Veja [docs/GITHUB-DEPLOY.md](docs/GITHUB-DEPLOY.md) e o workflow `.github/workflows/build.yml`.

## QR code

Após publicar em um domínio HTTPS, gere um QR apontando para a URL do app (ex.: `https://seusite.com`).

## Diferenças em relação ao projeto Base44

| Item | Base44 (pasta pai) | Frisoldas 1.1 |
|------|-------------------|---------------|
| Backend | Plataforma Base44 | API própria |
| Banco | Nuvem Base44 | SQLite local |
| Auth | OAuth Base44 | E-mail/senha JWT |
| Áudio/LLM | Core integrations | Upload local + organização de texto; voz via navegador quando disponível |
