# Financy

Aplicação fullstack de gestão de finanças pessoais (desafio Rocketseat).

Cada usuário cria uma conta e gerencia apenas as próprias **categorias** e **transações**, com dashboard de saldo do mês.

## Stack

| Camada | Tecnologias |
|--------|-------------|
| Backend | TypeScript, Express, Apollo Server, GraphQL, Prisma, SQLite, JWT |
| Frontend | React, TypeScript, Vite, Apollo Client, Tailwind CSS, React Hook Form, Zod |
| DX | Seed demo, Docker Compose |

## Estrutura

```text
Financy/
├── backend/     # API GraphQL (porta 4000)
├── frontend/    # React + Vite (porta 5173)
└── docker-compose.yml
```

## Como rodar localmente (npm)

### 1. Backend

```bash
cd backend
cp .env.example .env
```

Preencha o `.env`:

```env
JWT_SECRET=qualquer-texto-longo-e-aleatorio
DATABASE_URL=file:./dev.db
PORT=4000
```

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

API: [http://localhost:4000/graphql](http://localhost:4000/graphql)

### 2. Frontend

Em outro terminal:

```bash
cd frontend
cp .env.example .env
```

```env
VITE_BACKEND_URL=http://localhost:4000/graphql
```

```bash
npm install
npm run dev
```

App: [http://localhost:5173](http://localhost:5173)

## Conta demo

Após o seed:

| Campo | Valor |
|-------|-------|
| E-mail | `demo@financy.com` |
| Senha | `demo12345` |

## Docker Compose

```bash
docker compose up --build
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:4000/graphql](http://localhost:4000/graphql)

O SQLite fica em um volume persistente. Para zerar os dados:

```bash
docker compose down -v
```

## Páginas

| Rota | Descrição |
|------|-----------|
| `/` | Login (deslogado) ou Dashboard (logado) |
| `/signup` | Cadastro |
| `/transactions` | Lista, filtros e CRUD de transações |
| `/categories` | Grid e CRUD de categorias |
| `/profile` | Editar nome e logout |

Modais (Dialog): formulário de transação e formulário de categoria.

## Variáveis de ambiente

### Backend (`backend/.env.example`)

```env
JWT_SECRET=
DATABASE_URL=
PORT=
```

### Frontend (`frontend/.env.example`)

```env
VITE_BACKEND_URL=
```

## Layout

Design baseado no Figma Community [Financy](https://www.figma.com/design/FVle9MrWAXY3USvb5i2VlJ/Financy--Community-).
