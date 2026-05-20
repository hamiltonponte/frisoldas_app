PATH COMPLETO — SISTEMA DE AVALIAÇÃO PÓS-ATENDIMENTO WHATSAPP
OBJETIVO

Criar um sistema onde:

Cliente conversa com vendedor no WhatsApp
↓
Sistema detecta fim do atendimento
↓
Cliente recebe link
↓
Abre modal estilo Uber/iFood
↓
Avalia atendimento
↓
Sistema salva métricas
↓
Dashboard exibe resultados

SEM:

mensalidade
Meta Cloud API
plataforma externa

Usando somente:

Evolution API
Node.js
React
SQLite/PostgreSQL
ARQUITETURA COMPLETA
WHATSAPP
    ↓
EVOLUTION API
    ↓ webhook
BACKEND NODE.JS
    ↓
BANCO DE DADOS
    ↓
PAINEL REACT/PWA
STACK IDEAL
Parte	Tecnologia
WhatsApp	Evolution API
Engine WhatsApp	Baileys
Backend	Node.js
API	Express
Banco	SQLite inicialmente
Frontend	React
UI	TailwindCSS
Tempo real	Socket.io
Hospedagem futura	VPS Ubuntu
FASE 1 — INSTALAÇÃO
1 — INSTALAR DOCKER
Docker Desktop
2 — INSTALAR EVOLUTION
Clonar projeto

git clone https://github.com/EvolutionAPI/evolution-api.git

Entrar pasta

cd evolution-api

Subir containers

docker compose up -d

3 — ACESSAR PAINEL
http://localhost:8080
4 — CONECTAR WHATSAPP
escanear QR
sessão criada
FASE 2 — BACKEND
Estrutura
backend/
 ├── server.js
 ├── routes/
 ├── webhook/
 ├── services/
 ├── database/
 ├── timers/
 ├── public/
INSTALAR NODE
Node.js
DEPENDÊNCIAS

npm install express axios sqlite3 cors socket.io uuid

FUNÇÕES DO BACKEND
1 — RECEBER WEBHOOK

Recebe:

mensagens
status
tempo
quem enviou
2 — SALVAR CONVERSA

Tabela:

conversations

Campos:

Campo	Tipo
id	uuid
telefone	text
vendedor	text
status	text
ultima_mensagem	datetime
avaliacao_enviada	boolean
TABELA MENSAGENS
Campo	Tipo
id	uuid
conversa_id	uuid
autor	text
mensagem	text
data	datetime
TABELA AVALIAÇÕES
Campo	Tipo
id	uuid
conversa_id	uuid
estrelas	integer
encontrou_peca	text
rapidez	text
retornaria	text
comentario	text
FASE 3 — DETECTAR FIM DO ATENDIMENTO
REGRA PRINCIPAL
Atendimento finaliza quando:
última mensagem = vendedor
E
cliente parado = 20 minutos
TIMER

Executar:

setInterval()

a cada:

5 minutos
LÓGICA
SE:

status !== finalizado
E
ultimaMensagemAutor === vendedor
E
tempoSemResposta > 20min

ENTÃO:

enviar link avaliação
FASE 4 — ENVIO DA AVALIAÇÃO
Mensagem WhatsApp

Olá 😊

Seu atendimento foi finalizado.

Sua opinião é muito importante.

Avalie rapidamente nosso atendimento:

https://seudominio.com/feedback/8sd98f7sd98

FASE 5 — FRONTEND MODAL UBER
Estrutura visual
overlay escuro
↓
card central
↓
estrelas grandes
↓
perguntas dinâmicas
↓
comentário
↓
enviar
COMPONENTES
Modal principal
<FeedbackModal />
ESTADO
{
  rating: 0,
  encontrouPeca: "",
  rapidez: "",
  retornaria: "",
  problema: "",
  comentario: ""
}
COMPORTAMENTO
Se nota >= 4

Mostrar:

Encontrou sua peça?
Atendimento rápido?
Voltaria a comprar?
Se nota <= 2

Mostrar:

O que houve?
Não encontrou peça?
Demora?
Preço?
Atendimento ruim?
UX IDEAL
Tudo em UM modal

SEM:

múltiplas páginas
reload
etapas
ESTILO
Tailwind

Visual:

rounded-2xl
shadow-xl
backdrop-blur
mobile-first
FASE 6 — SALVAR AVALIAÇÃO
Endpoint
POST /feedback
Dados enviados
{
  "rating": 5,
  "foundPart": true,
  "fastService": true,
  "wouldReturn": true,
  "comment": "ótimo atendimento"
}
FASE 7 — DASHBOARD
Painel administrativo
Mostrar:
Métrica	Valor
Média atendimento	4.7
Encontrou peça	82%
Atendimento rápido	71%
Vendedores	ranking
Clientes satisfeitos	%
ALERTAS IMPORTANTES
Se nota <= 2

Sistema:

gera alerta
Exemplo
cliente insatisfeito
motivo: não encontrou peça
FASE 8 — REABERTURA AUTOMÁTICA
Se cliente responder depois
"preciso de outra peça"

Sistema:

reabre atendimento

e:

NÃO envia nova avaliação
FASE 9 — LINK COM TOKEN
Exemplo
/feedback/f8sdf98sdf98sdf

Token identifica:

cliente
vendedor
conversa
FASE 10 — HOSPEDAGEM FUTURA
Inicialmente

Rodar:

localhost
Depois
VPS Ubuntu
Recurso	Recomendado
RAM	4GB
CPU	2 vCPU
MELHORIAS FUTURAS
IA

Analisar:

cliente irritado
venda perdida
demora
peças mais procuradas
CATÁLOGO

Cliente pode consultar:

placa
modelo
peça
CRM

Histórico:

compras
avaliações
retorno
RANKING VENDEDORES
Vendedor	Nota
João	4.9
Carlos	4.7
MVP REAL
O QUE VOCÊ PRECISA FAZER PRIMEIRO

Somente:

WhatsApp
↓
detectar conversa parada
↓
enviar link
↓
modal único
↓
salvar avaliação

Isso já vira um sistema MUITO forte.