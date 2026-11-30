# PetzIn — Gestão de hospedagem para pets

Sistema web para o hotel e creche **PetzIn**: substitui a planilha da proprietária por uma base
com tutores, pets, histórico de saúde, canis e reservas. O hotel tem **15 canis**, e o sistema
**não aceita reservas com o hotel lotado**, inclusive quando várias pessoas reservam ao mesmo tempo.

> 📄 **A análise do desafio está em [`docs/ANALISE.md`](docs/ANALISE.md)**: problemas do modelo
> original, respostas às perguntas do enunciado, modelo de dados, regras e premissas.
> As decisões técnicas estão em [`docs/DECISOES.md`](docs/DECISOES.md).

<p align="center"><img src="docs/screenshots/nova-reserva.png" alt="Tela de nova reserva" width="820"></p>

<details>
<summary>Mais telas</summary>

![Painel](docs/screenshots/painel.png)

![Histórico do Rex](docs/screenshots/historico-do-rex.png)

</details>

## Sumário

- [Como rodar (Docker)](#como-rodar-docker) — o jeito recomendado, um comando
- [Como rodar para desenvolvimento](#como-rodar-para-desenvolvimento)
- [Testes](#testes)
- [Tecnologias e por quê](#tecnologias-e-por-quê)
- [O que dá para fazer na tela](#o-que-dá-para-fazer-na-tela)
- [Resumo da análise](#resumo-da-análise)
- [API](#api)
- [Estrutura do projeto](#estrutura-do-projeto)

---

## Como rodar (Docker)

**Pré-requisitos:** [Git](https://git-scm.com/) e [Docker Desktop](https://www.docker.com/products/docker-desktop/)
(ou Docker Engine com o plugin Compose v2). Nada mais precisa estar instalado.

```bash
# 1. Clone o repositório
git clone https://github.com/lucaasnogueira/petzin.git petzin
cd petzin

# 2. Suba banco, API e front-end (a primeira vez leva alguns minutos para baixar e compilar)
docker compose up --build
```

A subida termina quando os três serviços estão no ar. Para conferir, em outro terminal (na pasta do
projeto), rode `docker compose ps`: `db`, `api` e `web` devem aparecer como `healthy`. Então acesse:

| O quê                             | Endereço                     |
| --------------------------------- | ---------------------------- |
| **Aplicação**                     | http://localhost:8080        |
| **Documentação da API (Swagger)** | http://localhost:3000/docs   |
| API REST                          | http://localhost:3000/api/v1 |
| Health check                      | http://localhost:3000/health |

Na inicialização, a API **aplica as migrations e cria os dados iniciais** sozinha: os 15 canis,
a diária de R$ 80,00, as raças mais comuns e alguns tutores e pets de exemplo, incluindo o Carlos com o Rex e o Bolinha
do enunciado. Para subir sem os tutores e pets de exemplo (em um banco ainda vazio):

```bash
SEED_SAMPLE_DATA=false docker compose up --build                  # Linux, macOS e Git Bash
$env:SEED_SAMPLE_DATA='false'; docker compose up --build          # PowerShell
```

**Comandos úteis**

```bash
docker compose up --build -d   # sobe em segundo plano
docker compose logs -f api     # acompanha os logs da API
docker compose down            # para tudo (os dados ficam no volume)
docker compose down -v         # para tudo e apaga o banco
```

> **Outro fuso?** O hotel usa `America/Manaus` para decidir o que é "hoje". Para mudar, defina
> `HOTEL_TIMEZONE` ao subir (ex.: `HOTEL_TIMEZONE=America/Sao_Paulo docker compose up --build`): o
> compose repassa o mesmo valor para a API e para o front.

> **Porta ocupada?** Se já existir algo usando 3000 ou 8080, troque a porta na hora de subir:
> `API_PORT=3001 WEB_PORT=8081 docker compose up --build` (no PowerShell:
> `$env:API_PORT=3001; $env:WEB_PORT=8081; docker compose up --build`). O banco não ocupa porta da
> máquina: só a API o acessa, pela rede interna do Docker.

## Como rodar para desenvolvimento

Para rodar com _hot reload_, fora dos containers.

**Pré-requisitos:** Node.js **22** (há um `.nvmrc`) e um PostgreSQL 16. O mais simples é usar o
banco do próprio compose.

```bash
# 1. Instale as dependências dos dois apps (npm workspaces)
npm install

# 2. Suba só o banco, com a porta 5432 publicada na máquina
npm run db:up

# 3. Crie o .env da API a partir do exemplo
cp apps/api/.env.example apps/api/.env          # PowerShell: Copy-Item apps/api/.env.example apps/api/.env

# 4. Crie as tabelas e os dados iniciais
npm run db:migrate
npm run db:seed

# 5. Em dois terminais:
npm run dev:api     # API em http://localhost:3000 (Swagger em /docs)
npm run dev:web     # Front em http://localhost:5173 (o Vite repassa /api para a API)
```

Se a 5432 já estiver em uso, rode `DB_PORT=5433 npm run db:up` (no PowerShell:
`$env:DB_PORT=5433; npm run db:up`) e ajuste a porta em `DATABASE_URL`, no `apps/api/.env`. Para os
testes e2e, ajuste também `TEST_DATABASE_URL`. Um `docker compose up` sem o arquivo de
desenvolvimento recria o banco sem a porta; os dados continuam no volume.

Scripts úteis na raiz: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run format`.

Para usar outro fuso em desenvolvimento, mude `HOTEL_TIMEZONE` em `apps/api/.env` e crie
`apps/web/.env.local` com `VITE_HOTEL_TIMEZONE` igual.

## Testes

São **225 testes automatizados** em três níveis:

| Suíte                 | Comando                    | O que cobre                                                                                                                                       |
| --------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitários da API (76) | `npm run test -w apps/api` | Regras puras (diárias, compartilhamento de canil, preço, fases, datas, dinheiro), caso de uso de reserva e tradução de erros                      |
| **E2E da API (78)**   | `npm run test:e2e`         | Requisições HTTP reais contra PostgreSQL: fluxos, erros 400/404/409/422, constraints do banco, entradas hostis, queda do banco e **concorrência** |
| Front-end (71)        | `npm run test -w apps/web` | Cliente HTTP, formulários (validação e erros da API), reserva, cadastro em lote, select com busca, painéis e componentes                          |

Os testes e2e precisam de um PostgreSQL acessível em `localhost:5432` (usuário/senha `postgres`).
Com o banco do compose no ar (`npm run db:up`), basta rodar `npm run test:e2e`: o banco
`petzin_test` é criado e migrado automaticamente, sem tocar nos dados de desenvolvimento. Para usar
outro servidor, defina `TEST_DATABASE_URL`.

Destaque: o teste de concorrência dispara **25 reservas simultâneas** para o mesmo período e
verifica que exatamente **15 são confirmadas** e 10 recusadas com `HOTEL_FULL`, sem nenhum canil
reservado duas vezes. O cenário é repetido 10 vezes, porque corridas são intermitentes.

O pipeline de CI do GitHub Actions (`.github/workflows/ci.yml`) roda formatação, lint, checagem de tipos, todos
os testes (com um PostgreSQL de serviço), confere se as migrations estão em dia com o schema e sobe
a stack Docker para um _smoke test_.

## Tecnologias e por quê

| Camada         | Escolha                                      | Motivo                                                                                                                                                                  |
| -------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Banco          | **PostgreSQL 16**                            | `EXCLUDE constraint` com `daterange` impede no próprio banco duas reservas sobrepostas no mesmo canil, mesmo com acessos simultâneos.                                   |
| API            | **NestJS 11** + TypeScript                   | Módulos, injeção de dependência, validação e tratamento de erros globais; camadas `http` → `application` → `domain`, com a regra de dependência verificada pelo ESLint. |
| ORM            | **Drizzle ORM**                              | _SQL-first_ e TypeScript puro; migrations em SQL versionado, onde ficam a EXCLUDE constraint, o trigger e as FKs compostas.                                             |
| Validação      | class-validator + Problem Details (RFC 9457) | Erros consistentes com `code` estável, lista de campos inválidos e `requestId`.                                                                                         |
| Documentação   | Swagger / OpenAPI                            | Gerada a partir do código, com exemplos e respostas de erro por endpoint.                                                                                               |
| Front-end      | **React 19 + Vite**                          | Build rápido e componentização simples.                                                                                                                                 |
| Dados no front | TanStack Query                               | Cache, estados de carregamento e erro e invalidação após mutações sem estado global manual.                                                                             |
| Formulários    | React Hook Form + Zod                        | Validação imediata no cliente; erros do servidor aparecem no campo certo.                                                                                               |
| Testes         | Jest, Supertest, Vitest, Testing Library     | Unitários + e2e contra banco real + componentes.                                                                                                                        |
| Entrega        | Docker multi-stage + nginx + Compose         | Imagens enxutas (API sem devDependencies, roda sem root); nginx serve o front e faz proxy de `/api` (sem CORS).                                                         |

Detalhes e alternativas consideradas estão em [`docs/DECISOES.md`](docs/DECISOES.md).

## O que dá para fazer na tela

- **Tudo sem sair de onde está.** O botão **+** (ou `Ctrl+K`) busca e cria de qualquer tela. Criar,
  editar e consultar abrem no centro, e os painéis se empilham: criar um pet no meio da reserva não
  perde o que já foi preenchido.
- **Reserva guiada**, com calendário que mostra a lotação de cada dia, escolha do canil e um cartão
  com valor e vagas ao vivo.
- **Cadastro em lote:** tutor com vários pets, vários pets em sequência e várias raças de uma vez.
- **Painel do dia:** mapa dos canis, entradas, saídas, próximas reservas e ocupação de 14 dias.
- Selects com busca (sem depender de acento) e tela adaptada ao celular.

## Resumo da análise

O rascunho original guardava tudo em **uma linha por reserva**: dados do dono repetidos, vários
pets em um campo de texto (`"Rex e Bolinha"`), raças "pareadas" pela posição (`"Labrador e
Poodle"`), canil como número solto e `float` para dinheiro.

- **"E se o Carlos mudar de telefone?"** No modelo original, o telefone está copiado em cada
  reserva; atualizar exige achar todas as linhas, e qualquer uma esquecida fica com o número
  errado. **Agora** o telefone existe em um único lugar (`owners`), e as reservas apontam para o
  tutor: um `PATCH /owners/:id` atualiza tudo.
- **"E o histórico médico do Rex?"** No modelo original, o Rex não existe como registro; é um
  pedaço de texto. **Agora** cada pet tem id próprio, o histórico de saúde fica em
  `health_records` (`GET /pets/:id/health-records`) e as hospedagens são consultadas por pet
  (`GET /pets/:id/reservations`).

**Modelo:** `owners` 1—N `pets` 1—N `health_records`; `breeds` é o catálogo de raças por espécie; `reservations` liga um tutor a **um canil**
em um período; `reservation_pets` (N:N) liga a reserva a 1 ou 2 pets, com **FKs compostas que
garantem no banco que os pets são do tutor da reserva**; `daily_rates` guarda o preço com vigência
e a reserva copia o valor usado.

**Regras principais:** diárias = noites (o dia da saída não é cobrado); até 2 **cachorros** do
mesmo tutor por canil; valor **por canil**, não por pet; o canil é escolhido automaticamente; o
hotel lotado é recusado com `409 HOTEL_FULL`. As premissas adotadas e as perguntas que eu faria à
cliente estão na análise completa.

## API

Base: `/api/v1`. Documentação interativa em **`/docs`**.

| Recurso          | Endpoints                                                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Tutores          | `GET /owners?search=` · `GET /owners/:id` · `POST /owners` · `PATCH /owners/:id` · `DELETE /owners/:id`                                       |
| Pets             | `GET /pets?search=&ownerId=&species=` · `GET /pets/:id` · `POST /pets` · `PATCH /pets/:id` · `DELETE /pets/:id`                               |
| Raças            | `GET /breeds?search=&species=` · `POST /breeds` (uma ou várias) · `PATCH /breeds/:id` (renomeia em todos os pets) · `DELETE /breeds/:id`      |
| Histórico do pet | `GET /pets/:id/health-records` · `POST /pets/:id/health-records` · `DELETE /pets/:id/health-records/:recordId` · `GET /pets/:id/reservations` |
| Reservas         | `GET /reservations?phase=&ownerId=&petId=&from=&to=` · `GET /reservations/:id` · `POST /reservations` · `PATCH /reservations/:id/cancel`      |
| Disponibilidade  | `GET /availability?checkIn=&checkOut=` (vagas + valor) · `GET /availability/occupancy?from=&to=` (ocupação por dia)                           |
| Canis e preços   | `GET /kennels` · `PATCH /kennels/:id` · `GET /daily-rates` · `GET /daily-rates/effective?date=` · `POST /daily-rates`                         |

Exemplo:

```bash
curl -X POST http://localhost:3000/api/v1/reservations \
  -H "Content-Type: application/json" \
  -d '{ "ownerId": 1, "petIds": [1, 2], "checkIn": "2027-06-20", "checkOut": "2027-06-23" }'
```

Erros seguem **Problem Details** (`application/problem+json`):

```json
{
  "type": "/problems/kennel-sharing-dogs-only",
  "title": "Regra de negócio violada",
  "status": 422,
  "code": "KENNEL_SHARING_DOGS_ONLY",
  "detail": "Apenas cachorros da mesma família podem dividir o canil. Faça reservas separadas para os demais animais.",
  "instance": "/api/v1/reservations",
  "requestId": "6b1f3a2e-…"
}
```

## Estrutura do projeto

```
petzin/
├── .github/workflows/ci.yml          # Pipeline de CI
├── apps/
│   ├── api/                          # NestJS + Drizzle
│   │   ├── drizzle/                  # Migrations SQL versionadas (inclui EXCLUDE e trigger)
│   │   ├── src/
│   │   │   ├── common/               # Compartilhado entre módulos, nas mesmas camadas
│   │   │   ├── database/             # Schema, conexão e transações, migrations, seed
│   │   │   └── modules/
│   │   │       └── reservations/     # Todo módulo segue esta estrutura:
│   │   │           ├── domain/       #   regras puras, sem framework
│   │   │           ├── application/  #   casos de uso e portas
│   │   │           ├── infrastructure/ # adaptadores das portas (Drizzle)
│   │   │           └── http/         #   controllers e DTOs
│   │   ├── test/                     # E2E contra PostgreSQL real (inclui concorrência)
│   │   └── Dockerfile
│   └── web/                          # React + Vite
│       ├── src/
│       │   ├── app/                  # Providers, casca da aplicação e rotas (sob demanda)
│       │   ├── api/                  # Cliente HTTP tipado, um arquivo por recurso
│       │   ├── components/
│       │   │   ├── ui/               # Biblioteca própria: um componente + CSS por arquivo
│       │   │   ├── domain/           # KennelDoor, PhaseBadge, SpeciesSelect...
│       │   │   └── layout/           # Menu e páginas de erro
│       │   ├── features/             # dashboard, reservations, owners, pets, breeds...
│       │   │   ├── workspace/        #   painéis empilhados, busca geral e botão +
│       │   │   └── reservations/     #   páginas, components/, queries, schema e hooks
│       │   ├── hooks/ · lib/         # Hooks e funções sem interface
│       │   └── styles/               # Tokens de design e estilos base
│       ├── nginx.conf
│       └── Dockerfile
├── docs/
│   ├── ANALISE.md                    # Análise e modelagem
│   └── DECISOES.md                   # Decisões técnicas (ADRs)
├── docker-compose.yml                # Stack completa
└── docker-compose.dev.yml            # Publica a porta do banco (desenvolvimento)
```
