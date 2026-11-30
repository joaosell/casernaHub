# casernaHub

Fórum militar. Monorepo com back-end e front-end.

| Pasta    | Stack                                  | Porta                  |
| -------- | -------------------------------------- | ---------------------- |
| `back/`  | NestJS 11 + TypeORM + PostgreSQL 18    | 3000 (prefixo `/api`)  |
| `front/` | React 19 + Vite + Ant Design 6         | 5173                   |
| banco    | PostgreSQL 18 (Docker)                 | 5434                   |

## Requisitos

- Node.js 20.19+
- Docker
- Git

## 1. Clonar o repositório

```bash
git clone https://github.com/joaosell/casernaHub.git
cd casernaHub
```

## 2. Banco de dados (Docker)

O Postgres roda num container definido em `back/docker-compose.yml`, que lê as variáveis do `back/.env`:

| Variável  | Padrão       | Uso                                   |
| --------- | ------------ | ------------------------------------- |
| `DB_HOST` | `localhost`  | Host do banco (visto pela API)        |
| `DB_PORT` | `5434`       | Porta no host (mapeada para a 5432 do container) |
| `DB_USER` | `casernahub` | Usuário do Postgres                   |
| `DB_PASS` | `casernahub` | Senha do Postgres                     |
| `DB_NAME` | `casernahub` | Nome do banco                         |

- Container: `casernahub_db` (imagem `postgres:18`)
- Os dados ficam no volume `postgres_data`, então sobrevivem a `db:down`.
- Se a porta 5434 já estiver em uso, troque `DB_PORT` no `.env` antes de subir.
- Para conectar com um cliente (DBeaver, pgAdmin etc.): `localhost:5434`, usuário/senha/banco `casernahub`.

```bash
cd back
cp .env.example .env      # ajuste JWT_SECRET (comando para gerar está no próprio arquivo)
npm run db:up             # sobe o container e espera ficar saudável
```

Para apagar o banco e começar do zero: `docker compose down -v` (dentro de `back/`). Isso remove todos os dados.

## 3. Back-end

Ainda em `back/`, com o banco no ar:

```bash
npm install
npm run migration:run     # cria as tabelas
npm run seed:demo         # categorias, avisos e dados de demonstração
npm run start:dev         # API em http://localhost:3000/api
```

> Para popular só o básico (categorias e avisos, sem usuários/tópicos de demo), use `npm run seed` no lugar de `npm run seed:demo`.

Login de demonstração: `admin@casernahub.com` / `Caserna2026` (mesma senha para todas as contas de demo).

## 4. Front-end (outro terminal)

```bash
cd front
npm install
npm run dev               # http://localhost:5173
```

Em desenvolvimento o Vite repassa as chamadas `/api/...` para `http://localhost:3000` (veja `front/vite.config.ts`).

## Comandos úteis (back)

| Comando                    | O que faz                               |
| -------------------------- | --------------------------------------- |
| `npm run db:down`          | Para o container do banco               |
| `npm run migration:show`   | Lista migrações aplicadas/pendentes     |
| `npm run migration:revert` | Desfaz a última migração                |

Ao puxar alterações novas do repositório, rode `npm run migration:run` de novo para aplicar migrações pendentes.
