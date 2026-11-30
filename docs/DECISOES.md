# Decisões técnicas

Registro curto das principais escolhas, no formato de ADRs (_Architecture Decision Records_):
contexto, decisão e consequências. A análise de negócio está em [ANALISE.md](./ANALISE.md).

---

## ADR-01 — PostgreSQL como banco de dados

**Contexto.** A regra mais crítica, "não aceitar reserva com o hotel lotado", precisa ser
garantida também sob acessos simultâneos.

**Decisão.** PostgreSQL 16, pelo recurso de **EXCLUDE constraints com `daterange`** (extensão
`btree_gist`). Ele expressa "um canil não pode ter duas reservas com períodos sobrepostos" de forma
declarativa e atômica, no próprio banco.

**Alternativas.** SQL Server não tem exclusion constraints; a mesma garantia
exigiria transações `SERIALIZABLE` ou locks `UPDLOCK, HOLDLOCK` em toda escrita, com mais código e
mais risco de esquecer um caminho. MySQL tem a mesma limitação.

**Consequências.** A regra vale para qualquer cliente que escreva no banco. Em SQL Server, eu
manteria a mesma arquitetura e usaria `sp_getapplock` no lugar da trava da agenda, com
uma trigger no papel da constraint.

## ADR-02 — Drizzle ORM em vez de Prisma

**Contexto.** O modelo depende de recursos que ORMs costumam não modelar: EXCLUDE constraint,
trigger, FKs compostas e `CHECK`s.

**Decisão.** Drizzle ORM: TypeScript puro (sem binário nativo), _SQL-first_ e com migrations em
arquivos `.sql` versionados. As regras que o schema não expressa ficam em uma migration SQL escrita
à mão (`apps/api/drizzle/0001_integrity_rules.sql`), revisável como qualquer código.

**Consequências.** Queries tipadas e próximas do SQL que rodam de fato; imagem Docker menor, sem
engine. O CI roda `drizzle-kit check` (histórico consistente) e `drizzle-kit generate`, que falha se
houver mudança no schema sem migration.

## ADR-03 — NestJS com arquitetura em camadas

**Decisão.** NestJS 11, com um módulo por contexto (`owners`, `pets`, `reservations`...) e quatro
camadas em cada um. As dependências apontam sempre para dentro:

| Camada            | Responsabilidade                                                  | Conhece       |
| ----------------- | ----------------------------------------------------------------- | ------------- |
| `domain/`         | Tipos, regras puras e erros de negócio. TypeScript sem framework. | nada          |
| `application/`    | Casos de uso e **portas** (classes abstratas de repositório).     | `domain`      |
| `infrastructure/` | Adaptadores das portas com Drizzle.                               | `application` |
| `http/`           | Controllers, DTOs e documentação OpenAPI.                         | `application` |

A regra é verificada pelo ESLint (`no-restricted-imports` em `apps/api/eslint.config.mjs`): importar
o Drizzle no domínio, por exemplo, quebra o CI.

**Transações.** O caso de uso depende da porta `TransactionRunner`; o adaptador guarda a transação
em `AsyncLocalStorage`, e os repositórios a usam sem receber a conexão por parâmetro.

**Consequências.** As regras de reserva são testadas sem banco e sem Nest, com portas em memória
(`create-reservation.use-case.spec.ts`), e "hoje" vem da porta `Clock`. Erros de domínio não
conhecem HTTP: `problem-mapper.ts` traduz o tipo do erro em status. O custo é ter mais arquivos por
módulo. CRUDs simples usam um único _service_; só reservas, onde há orquestração, têm um caso de
uso por operação.

## ADR-04 — Datas como dias de calendário (`'AAAA-MM-DD'`)

**Contexto.** Entrada e saída são **dias**, não instantes. Usar `Date`/`timestamp` introduz bugs de
fuso: `2025-11-10T00:00Z` é 09/11 às 20h em Manaus.

**Decisão.** Coluna `DATE`, string `'AAAA-MM-DD'` na API e no código (com parser do driver `pg`
desligado para `DATE`), aritmética em UTC e "hoje" calculado no fuso do hotel (`HOTEL_TIMEZONE`).
Validação estrita: `2025-02-30` e `10/11/2025` são 400.

## ADR-05 — Dinheiro como decimal exato

**Decisão.** `NUMERIC(10,2)` no banco, string decimal na API (`"80.00"`), cálculo em centavos
inteiros. A diária é copiada para a reserva (snapshot), e uma tabela `daily_rates` com vigência
permite mudar o preço sem reescrever o histórico.

## ADR-06 — Erros no formato Problem Details (RFC 9457)

**Decisão.** Um filtro global converte toda exceção em `application/problem+json` com um `code`
estável, `requestId` e, em erros de validação, a lista de campos. Regras de negócio lançam erros de
domínio (`BusinessRuleError` → 422, `ConflictError` → 409, `NotFoundError` → 404); nenhum controller
monta resposta de erro.

**Consequências.** O front-end trata erros de forma uniforme: mostra `detail`, marca os campos de
`errors[]` nos inputs e exibe o `requestId` para suporte. Violações de constraint que escapem viram
4xx coerentes.

## ADR-07 — React + Vite + TanStack Query no front-end

**Decisão.** React 19 com Vite e TypeScript. **TanStack Query** para estado de servidor (cache,
invalidação após mutações, estados de carregamento e erro), **React Hook Form + Zod** para
formulários e **React Router**. Sem biblioteca de componentes: uma camada própria de UI
(`components/ui`) mostra a componentização pedida no desafio.

**Organização.** Por _feature_ (`features/reservations`, `features/pets`...). Em cada uma, as
páginas só compõem; `components/` desenha, `queries.ts` fala com a API e `*.schema.ts` valida. A
lógica da tela de reserva fica em um hook (`use-reservation-form.ts`). `components/ui` é a biblioteca
própria, com um componente por arquivo e o CSS ao lado, e o ESLint impede que ela importe features.
Cada página é carregada sob demanda (_lazy route_).

**Consequências.** A validação do Zod dá feedback imediato, e a da API continua sendo a fonte da
verdade: erros de campo do servidor aparecem no input correspondente.

## ADR-08 — Monorepo com npm workspaces

**Decisão.** `apps/api` e `apps/web` no mesmo repositório, com **npm workspaces** (nada a instalar
além do Node). Um `npm install` na raiz instala tudo, e scripts na raiz rodam lint, testes e build
dos dois apps.

**Consequências.** Avaliação e CI simples. Os contratos da API ficam espelhados em
`apps/web/src/api/types.ts`; com o projeto crescendo, o próximo passo seria gerar esses tipos a
partir do OpenAPI (`/docs/openapi.json`) que a API já publica.

## ADR-09 — Testes contra banco real

**Decisão.** Testes unitários (Jest) para regras puras, e testes **e2e contra PostgreSQL real**
para tudo que depende do banco: constraints, FKs compostas, trigger, transações e concorrência.

**Consequências.** Mocks não pegariam os deadlocks que os testes de concorrência encontraram
(detalhes em ANALISE.md, seção 5.2). Os e2e usam um banco separado (`petzin_test`),
criado automaticamente, e um relógio fixo.

## ADR-10 — Painéis empilhados para operar sem sair da tela

**Contexto.** No balcão, uma reserva costuma começar com um tutor ou pet ainda não cadastrado. Com
uma página por cadastro, o atendente perdia o que já tinha preenchido para ir criar o que faltava.

**Decisão.** Um _workspace_ (`features/workspace`) abre detalhes e formulários em painéis
por cima de qualquer página, sobre `<dialog>` nativo: sempre no centro da tela. Os painéis são **empilhados**: criar um pet no
meio da reserva abre outro painel e, ao salvar, o pet volta selecionado. O botão **+** (ou Ctrl+K)
busca e cria de qualquer lugar. As páginas de detalhe continuam existindo (links, Ctrl+clique) e
usam os mesmos componentes dos painéis.

**Consequências.** Os painéis são renderizados na raiz, fora de quem os abriu, então um formulário
nunca fica dentro de outro. Fechar um formulário alterado pede confirmação; trocar de página fecha
todos. O cadastro de tutor com vários pets faz uma chamada por recurso: se um pet falhar, o tutor já
salvo é mantido e só o que falta é reenviado. Um endpoint transacional seria o próximo passo.

## ADR-11 — Catálogo de raças com chave natural

**Contexto.** Raça era texto livre: "Labrador", "labrador" e "Lab" conviviam, e nada impedia um gato
labrador.

**Decisão.** Tabela `breeds` (espécie + nome), referenciada por uma **FK composta natural**
`pets (species, breed) → breeds (species, name)`, com `ON UPDATE CASCADE` e `ON DELETE RESTRICT`.
`POST /breeds` recebe uma lista e é idempotente: cadastra o que falta e ignora o que já existe.

**Consequências.** O contrato de pets não mudou (`breed` continua sendo o nome) e nenhuma consulta
precisou de JOIN. Renomear uma raça vale para todos os pets na mesma instrução. As raças iniciais
ficam na migration, e não no seed que roda a cada boot, para que uma raça removida não volte.

## ADR-12 — Selects com busca e paginação

**Decisão.** Um `Combobox` próprio substitui todos os `<select>`. Listas curtas filtram no cliente;
tutores e raças buscam no servidor e carregam mais ao rolar. A lista abre em um _popover_ (camada
superior), então nunca é cortada por painéis ou tabelas, e só consulta a API depois de aberta.

**Consequências.** A busca ignora acentos nas duas pontas (`unaccent` no PostgreSQL). Cadastrar o que
falta é uma opção da própria lista.

## ADR-13 — Reserva como fluxo único, com calendário próprio

**Contexto.** A primeira versão tinha dois cards e campos nativos de data: a recepção só descobria
que o dia estava lotado depois de preencher tudo.

**Decisão.** Um fluxo contínuo (quem, quando, em qual canil) ao lado de um resumo sempre visível. O
calendário é próprio, sem biblioteca, e mostra a ocupação de cada dia a partir de
`GET /availability/occupancy`. Os campos de data continuam ali, para quem prefere digitar.

**Consequências.** A lotação aparece antes da escolha. Um dia lotado não pode ser entrada, mas pode
ser saída, porque o intervalo é semiaberto (R2). A palavra final continua sendo da API. O cálculo do
mês (`lib/dates.ts`) é puro e testado; o calendário é navegável pelo teclado.

## ADR-14 — Queda do banco e da API

**Decisão.** A API trata o erro de conexões ociosas do pool (`pool.on('error')`) em vez de cair junto
com o banco; todos os serviços usam `restart: unless-stopped`. O nginx resolve o endereço da API
dinamicamente e desiste de conectar em 2 s.

**Consequências.** Reiniciar o PostgreSQL não derruba a API (há teste e2e que encerra as conexões à
força). Com a API fora, a tela mostra o erro em segundos, em vez de carregar sem fim.
