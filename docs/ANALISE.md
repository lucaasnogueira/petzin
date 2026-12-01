# Análise e modelagem — PetzIn

Este documento registra como o problema foi entendido, o que havia de errado no rascunho do
desenvolvedor anterior, como o modelo foi redesenhado e quais decisões e premissas sustentam a
implementação. O código segue exatamente o que está descrito aqui; cada regra aponta onde é garantida.

- [1. O pedido da cliente](#1-o-pedido-da-cliente)
- [2. Problemas do modelo original](#2-problemas-do-modelo-original)
- [3. Modelo proposto](#3-modelo-proposto)
- [4. Regras de negócio e premissas](#4-regras-de-negócio-e-premissas)
- [5. Integridade e concorrência](#5-integridade-e-concorrência)
- [6. Tratamento de erros](#6-tratamento-de-erros)
- [7. Perguntas para a cliente](#7-perguntas-para-a-cliente)
- [8. Próximos passos](#8-próximos-passos)

---

## 1. O pedido da cliente

Do e-mail da proprietária saem os requisitos:

| Trecho do e-mail                                                    | Requisito                                                       |
| ------------------------------------------------------------------- | --------------------------------------------------------------- |
| "registrar os cachorros, gatos e outros animais"                    | Cadastro de pets com **espécie** (não só cachorros).            |
| "nome do pet, a raça e o nome do dono"                              | Pet e tutor são entidades diferentes; um tutor tem vários pets. |
| "data de entrada e saída"                                           | Reserva com período.                                            |
| "Nós temos 15 canis no total"                                       | Capacidade finita e controlada: 15 unidades.                    |
| "até dois cachorros no mesmo canil, se forem da mesma família"      | Um canil comporta 1 pet, ou 2 cachorros do mesmo tutor.         |
| "valor fixo por canil usado por dia"                                | Preço = diárias × diária **por canil** (não por pet).           |
| "não deixa o sistema aceitar reservas se o hotel já estiver lotado" | Bloqueio de overbooking, inclusive com acessos simultâneos.     |

## 2. Problemas do modelo original

```json
{
  "id_reserva": 901,
  "nome_do_dono": "Carlos Almeida",
  "telefone_dono": "11999999999",
  "nome_do_pet": "Rex e Bolinha",
  "raca_do_pet": "Labrador e Poodle",
  "data_entrada": "2023-11-10",
  "data_saida": "2023-11-15",
  "numero_do_canil": 5,
  "valor_total_pago": 350.0
}
```

O rascunho é uma **tabela única desnormalizada**: tudo em uma linha por reserva. Funciona como
planilha, mas não como base de um sistema.

### 2.1 Problemas arquiteturais e de integridade

| #   | Problema                                                                       | Consequência                                                                                                                                              |
| --- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Dados do tutor copiados em cada reserva** (`nome_do_dono`, `telefone_dono`). | Anomalia de atualização: o mesmo dado vive em N lugares e diverge. Não existe "o Carlos", só textos parecidos. Dois "Carlos Almeida" são indistinguíveis. |
| 2   | **Vários pets em um campo de texto** (`"Rex e Bolinha"`).                      | Viola a 1ª forma normal (valor não atômico). Não dá para contar pets, buscar um pet, nem saber quantos animais estão no hotel.                            |
| 3   | **Raças "pareadas por posição"** (`"Labrador e Poodle"`).                      | A relação "Rex é Labrador" depende da ordem das palavras em duas strings. Um erro de digitação desfaz o vínculo silenciosamente.                          |
| 4   | **Pet não existe fora da reserva.**                                            | Não há identidade (id) do animal: o histórico do Rex se perde entre reservas, e um pet sem reserva não pode ser cadastrado.                               |
| 5   | **Sem espécie.**                                                               | A cliente fala em cachorros, gatos e outros animais, e a regra de dividir canil vale para cachorros. Sem espécie, a regra não é verificável.              |
| 6   | **`numero_do_canil` é um número solto.**                                       | Nada impede o canil 99, nem marca um canil em manutenção. A capacidade de 15 só existe na cabeça de quem usa.                                             |
| 7   | **Nada impede sobreposição.**                                                  | Duas reservas no canil 5 no mesmo período são aceitas. O mesmo pet pode estar em dois canis ao mesmo tempo.                                               |
| 8   | **`valor_total_pago` mistura conceitos.**                                      | "Valor da reserva" (devido) não é "valor pago". Pagamento parcial, sinal ou estorno não cabem.                                                            |
| 9   | **Preço sem histórico.**                                                       | Se a diária mudar, não se sabe por qual valor cada reserva foi feita. Recalcular o histórico com o preço novo estaria errado.                             |
| 10  | **`float` para dinheiro** (`350.00`).                                          | Ponto flutuante não representa centavos com exatidão (`0.1 + 0.2 ≠ 0.3`).                                                                                 |
| 11  | **Sem status.**                                                                | Cancelar significa apagar a linha e perder o histórico, ou deixá-la ocupando o canil.                                                                     |
| 12  | **Datas sem regra.**                                                           | `data_saida` anterior a `data_entrada` é aceita, e o total não confere com o período.                                                                     |
| 13  | **Nomes em português com prefixo redundante** (`nome_do_pet`, `raca_do_pet`).  | Sintoma de uma entidade "achatada" dentro de outra.                                                                                                       |

### 2.2 "O que acontece se o Carlos mudar de telefone?"

No modelo original, o telefone está gravado **em cada reserva** do Carlos. Atualizar exige
encontrar todas as linhas dele, e não há chave para isso: buscar pelo nome pega homônimos e perde
reservas com nome digitado diferente. Na prática:

- reservas antigas ficam com o telefone velho, e o hotel liga para o número errado;
- se a atualização for feita "em lote" pelo nome, telefones de outros clientes com o mesmo nome
  são sobrescritos;
- não há fonte da verdade: qual dos telefones é o atual?

**No modelo proposto** o telefone vive em um único registro (`owners.phone`), e as reservas
referenciam o tutor por `owner_id`. A mudança é um `PATCH /owners/:id` e todas as reservas,
passadas e futuras, passam a mostrar o contato novo. Há um teste e2e exatamente para isso
(`"e se o Carlos mudar de telefone?"` em `apps/api/test/owners-pets.e2e-spec.ts`).

### 2.3 "Como o sistema lidaria com a busca pelo histórico médico do Rex individualmente?"

**Não lidaria.** O Rex não existe como registro: ele é um pedaço do texto `"Rex e Bolinha"`. Para
achar algo sobre ele seria preciso fazer `LIKE '%Rex%'`, que:

- encontra "Rex" de outros tutores e falsos positivos ("Rexona", "T-Rex");
- não separa o que é do Rex do que é do Bolinha, porque estão na mesma linha;
- não tem onde guardar uma vacina ou alergia: não há tabela de saúde e nada a que ligá-la.

**No modelo proposto** o Rex é uma linha em `pets` com id próprio. O histórico médico fica em
`health_records` (vacinas, consultas, medicações, alergias, observações) ligado por `pet_id`, com
índice `(pet_id, recorded_at DESC)`. O histórico de hospedagens sai de `reservation_pets`:

- `GET /pets/{id}/health-records` traz o histórico de saúde do Rex, do mais recente ao mais antigo;
- `GET /pets/{id}/reservations` traz as hospedagens do Rex, sozinho ou com o Bolinha.

## 3. Modelo proposto

### 3.1 Diagrama entidade-relacionamento

```mermaid
erDiagram
    OWNERS ||--o{ PETS : "possui"
    BREEDS |o--o{ PETS : "classifica"
    OWNERS ||--o{ RESERVATIONS : "faz"
    PETS ||--o{ HEALTH_RECORDS : "tem histórico"
    KENNELS ||--o{ RESERVATIONS : "é ocupado por"
    RESERVATIONS ||--|{ RESERVATION_PETS : "hospeda"
    PETS ||--o{ RESERVATION_PETS : "participa de"

    OWNERS {
        serial id PK
        varchar name
        varchar phone "somente dígitos"
        varchar email UK "opcional"
    }
    PETS {
        serial id PK
        int owner_id FK
        varchar name
        enum species "DOG | CAT | OTHER"
        varchar breed FK "opcional, com species"
        date birth_date
        varchar notes
    }
    BREEDS {
        serial id PK
        enum species UK
        varchar name UK "única por espécie"
    }
    HEALTH_RECORDS {
        serial id PK
        int pet_id FK
        enum type "VACCINE | CONSULTATION | MEDICATION | ALLERGY | OBSERVATION"
        varchar description
        date recorded_at
    }
    KENNELS {
        serial id PK
        int number UK "1..15"
        boolean active
    }
    DAILY_RATES {
        serial id PK
        numeric amount "10,2"
        date valid_from UK
    }
    RESERVATIONS {
        serial id PK
        int owner_id FK
        int kennel_id FK
        date check_in
        date check_out "exclusivo"
        int nights
        numeric daily_rate "snapshot"
        numeric total_amount
        enum status "CONFIRMED | CANCELLED"
        timestamptz cancelled_at
    }
    RESERVATION_PETS {
        int reservation_id PK, FK
        int pet_id PK, FK
        int owner_id FK "participa das duas FKs compostas"
    }
```

`DAILY_RATES` não tem relacionamento por chave: a reserva copia o valor vigente (snapshot) no
momento em que é criada.

### 3.2 Entidades

| Tabela             | Papel                                   | Destaques                                                                                                                     |
| ------------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `owners`           | Tutor (dono).                           | Telefone normalizado só com dígitos (`CHECK` com regex). E-mail opcional e único.                                             |
| `pets`             | Cada animal, com identidade própria.    | Espécie como `enum`. `UNIQUE (id, owner_id)` existe para servir de alvo da FK composta.                                       |
| `breeds`           | Catálogo de raças por espécie.          | FK composta `pets (species, breed)`: raça sempre da espécie certa; renomear atualiza os pets (`ON UPDATE CASCADE`).           |
| `health_records`   | Histórico de saúde por pet.             | Responde à pergunta do Rex. `ON DELETE CASCADE` a partir do pet.                                                              |
| `kennels`          | Unidade física (15 no seed).            | `active` permite tirar um canil de uso (manutenção) sem apagar o histórico.                                                   |
| `daily_rates`      | Tabela de preços com vigência.          | Mudança de preço é um novo registro com `valid_from`; nada é sobrescrito.                                                     |
| `reservations`     | Ocupação de **um** canil em um período. | Guarda `nights`, `daily_rate` (snapshot) e `total_amount`, com `CHECK`s de coerência.                                         |
| `reservation_pets` | N:N reserva ↔ pets.                     | FKs compostas `(reservation_id, owner_id)` e `(pet_id, owner_id)`: o banco garante que todos os pets são do tutor da reserva. |

**Por que "uma reserva = um canil"?** A cobrança e a capacidade são por canil. Um tutor com três
cachorros precisa de dois canis, ou seja, duas reservas. Isso mantém a regra de capacidade simples
e verificável no banco: uma `EXCLUDE constraint` por `kennel_id` resolve o overbooking. Se no
futuro for preciso agrupar canis de uma mesma família em uma "estadia", basta uma tabela `stays`
acima de `reservations`, sem mudar as regras.

### 3.3 A reserva do enunciado no modelo novo

A reserva 901 vira seis registros relacionados (além do canil e das raças, que já existem no catálogo) (o seed de demonstração cria o mesmo cenário, com datas próximas de hoje):

```jsonc
// owners
{ "id": 1, "name": "Carlos Almeida", "phone": "11999999999", "email": "carlos.almeida@email.com" }

// pets
{ "id": 1, "ownerId": 1, "name": "Rex",     "species": "DOG", "breed": "Labrador" }
{ "id": 2, "ownerId": 1, "name": "Bolinha", "species": "DOG", "breed": "Poodle" }

// reservations: um canil, valor por canil
{ "id": 901, "ownerId": 1, "kennelId": 5, "checkIn": "2023-11-10", "checkOut": "2023-11-15",
  "nights": 5, "dailyRate": "70.00", "totalAmount": "350.00", "status": "CONFIRMED" }

// reservation_pets
{ "reservationId": 901, "petId": 1, "ownerId": 1 }
{ "reservationId": 901, "petId": 2, "ownerId": 1 }
```

E a API devolve a reserva já montada para quem consome:

```json
{
  "id": 901,
  "status": "CONFIRMED",
  "phase": "FINISHED",
  "checkIn": "2023-11-10",
  "checkOut": "2023-11-15",
  "nights": 5,
  "dailyRate": "70.00",
  "totalAmount": "350.00",
  "owner": { "id": 1, "name": "Carlos Almeida", "phone": "11999999999" },
  "kennel": { "id": 5, "number": 5 },
  "pets": [
    { "id": 2, "name": "Bolinha", "species": "DOG", "breed": "Poodle" },
    { "id": 1, "name": "Rex", "species": "DOG", "breed": "Labrador" }
  ],
  "notes": null,
  "cancelledAt": null,
  "createdAt": "2023-11-01T13:00:00.000Z"
}
```

> Note que 350,00 / 5 diárias = 70,00 por canil: o valor do rascunho fecha com cobrança **por
> canil** e por noite (por pet, seriam 35,00 por dia). Isso é coerente com a leitura do e-mail.

## 4. Regras de negócio e premissas

O e-mail deixa lacunas. Em vez de travar, adotei a interpretação mais razoável, documentei e
isolei cada regra em um ponto do código (as camadas `domain/` de cada módulo e
`apps/api/src/common/domain/stay-period.ts`), para que mudar uma premissa seja uma alteração pequena e testada. As premissas marcadas com ❓
viram perguntas para a cliente (seção 7).

| #   | Regra / premissa                                                                                                                                   | Onde é garantida                                                                                        |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| R1  | **Diárias = noites.** Entrada 10/11 e saída 15/11 são 5 diárias; o dia da saída não é cobrado. ❓                                                  | Domínio (`validateStayPeriod`) + `CHECK nights = check_out - check_in`                                  |
| R2  | **Intervalo semiaberto `[entrada, saída)`.** O canil fica livre no dia da saída e pode receber outra entrada no mesmo dia.                         | `daterange(check_in, check_out, '[)')` na EXCLUDE constraint                                            |
| R3  | Mínimo de 1 diária (saída > entrada).                                                                                                              | Domínio + `CHECK check_out > check_in`                                                                  |
| R4  | Entrada não pode ser no passado ("hoje" no fuso do hotel, `America/Manaus`). A consulta de disponibilidade aceita datas passadas.                  | Domínio (com relógio injetável)                                                                         |
| R5  | Estadia máxima de 90 diárias e agenda aberta até 365 dias à frente, na reserva e na cotação. ❓                                                    | Domínio (`STAY_LIMITS`)                                                                                 |
| R6  | **"Mesma família" = mesmo tutor.** Todos os pets da reserva são do tutor da reserva. ❓                                                            | Domínio + **FKs compostas** em `reservation_pets`                                                       |
| R7  | **Máximo de 2 pets por canil.**                                                                                                                    | Domínio + **trigger** `reservation_pets_max_two`                                                        |
| R8  | **Dividir canil só vale para cachorros**, como diz o e-mail. Gato e "outros" ficam sozinhos. ❓                                                    | Domínio (`validateKennelGroup`); trocar a espécie de quem divide canil é recusado (`PET_SHARES_KENNEL`) |
| R9  | **Todos os animais ocupam canil.** Os 15 canis são a capacidade total do hotel, inclusive para gatos. ❓                                           | Modelo (toda reserva tem `kennel_id`)                                                                   |
| R10 | **Hotel lotado = nenhum canil livre em todo o período.** O canil fica o período inteiro com o mesmo pet; não há troca de canil no meio da estadia. | Caso de uso, com a agenda travada + EXCLUDE constraint                                                  |
| R11 | Um pet não pode estar em duas reservas sobrepostas.                                                                                                | Caso de uso, com a agenda travada                                                                       |
| R12 | **Preço por canil**, não por pet: 1 ou 2 cachorros pagam o mesmo.                                                                                  | Domínio (`calculateTotal`) + `CHECK total = nights × daily_rate`                                        |
| R13 | Vale a diária **vigente na data de entrada**, copiada para a reserva. Alterar o preço não muda reservas existentes. ❓                             | `daily_rates.valid_from` + snapshot em `reservations.daily_rate`                                        |
| R14 | Novos preços só a partir de hoje (não se reescreve o passado).                                                                                     | Domínio (`RATE_IN_THE_PAST`)                                                                            |
| R15 | Cancelamento só **antes do dia da entrada**; o canil é liberado na hora. Reserva cancelada continua no histórico. ❓                               | Domínio (`ensureCancellable`) + EXCLUDE só para `CONFIRMED`                                             |
| R16 | Canil inativo não recebe reservas; não se desativa canil com reserva em andamento ou futura.                                                       | Domínio                                                                                                 |
| R17 | Tutor com pets e pet com histórico de hospedagem não são apagados (o histórico é o valor do sistema).                                              | Domínio + `ON DELETE RESTRICT`                                                                          |
| R18 | O **canil é escolhido automaticamente** (o primeiro livre por número), mas a recepção pode escolher um específico.                                 | Caso de uso `CreateReservationUseCase`                                                                  |
| R19 | **Raça é opcional.** Há animais sem raça definida, e em "outros animais" ela pode não se aplicar. Espécie e nome são obrigatórios. ❓              | `pets.breed` aceita nulo; nome e espécie são `NOT NULL` + DTO                                           |
| R20 | Quando informada, a raça precisa estar no **catálogo da espécie**; raça em uso não é removida.                                                     | FK composta + domínio (`BREED_NOT_REGISTERED`, `BREED_IN_USE`)                                          |

**Fase da reserva.** O status gravado é só `CONFIRMED` ou `CANCELLED`. "Agendada", "Hospedado" e
"Concluída" são **derivadas da data de hoje** (`phase` na resposta). Assim não é preciso um job
que mude status à meia-noite, e não existe estado inconsistente como "concluída com saída no futuro".

## 5. Integridade e concorrência

### 5.1 Defesa em camadas

Cada regra crítica é verificada em mais de um nível. A validação na aplicação dá mensagens
claras; a do banco garante a regra mesmo diante de bugs, scripts ou outros sistemas escrevendo
direto no banco.

| Camada                  | O que verifica                                                 | Exemplo de resposta                           |
| ----------------------- | -------------------------------------------------------------- | --------------------------------------------- |
| DTO (class-validator)   | Formato: tipos, datas reais `AAAA-MM-DD`, campos desconhecidos | 400 `VALIDATION_FAILED`                       |
| Domínio (funções puras) | Regras de negócio                                              | 422 `KENNEL_SHARING_DOGS_ONLY`                |
| Aplicação (transação)   | Estado atual: existência, agenda, vagas                        | 404 `PET_NOT_FOUND`, 409 `HOTEL_FULL`         |
| Banco (constraints)     | Invariantes que nunca podem quebrar                            | `23P01` vira 409 se escapar das camadas acima |

### 5.2 Overbooking sob acesso simultâneo

O ponto mais delicado do sistema é **"não aceitar reserva se o hotel estiver lotado"**. Verificar
isso só na aplicação (consultar vagas e depois inserir) tem uma condição de corrida clássica: duas
recepcionistas reservando o último canil ao mesmo tempo veem o canil livre, e **as duas gravam**.

A solução tem duas camadas:

1. **Trava da agenda** — quem reserva, desativa um canil ou troca a espécie de um pet começa a transação com
   `pg_advisory_xact_lock`. As decisões sobre a agenda acontecem uma de cada vez: o que foi
   consultado (vagas, conflitos dos pets, canil ativo) continua valendo na hora de gravar. A trava
   é liberada sozinha no fim da transação, e consultas e cadastros não passam por ela.
2. **EXCLUDE constraint no PostgreSQL** — a última linha de defesa. Mesmo que um script ou um bug
   ignore a trava, o banco recusa duas reservas confirmadas no mesmo canil com períodos sobrepostos:

   ```sql
   ALTER TABLE reservations ADD CONSTRAINT reservations_no_kennel_overlap
     EXCLUDE USING gist (kennel_id WITH =, daterange(check_in, check_out, '[)') WITH &&)
     WHERE (status = 'CONFIRMED');
   ```

**Por que não só a constraint?** Foi a primeira versão: tentar o INSERT no primeiro canil livre e,
em caso de conflito (`23P01`), tentar o próximo. Ela nunca permite overbooking, mas duas transações
que inserem no mesmo canil ao mesmo tempo podem esperar uma pela outra. O PostgreSQL resolve o
**deadlock** (`40P01`) abortando uma delas, e reservas válidas falhavam de forma intermitente
(3 de 30 execuções do teste de concorrência). Para um hotel de 15 canis, serializar transações de
poucos milissegundos é mais simples e previsível do que repetir tentativas.

**Prova automatizada** (`apps/api/test/concurrency.e2e-spec.ts`): 25 reservas em paralelo para o
mesmo período resultam em **exatamente 15 confirmadas e 10 recusadas com `HOTEL_FULL`**, sem canil
duplicado. Como corridas são intermitentes, o cenário é repetido 10 vezes. Outro teste disputa
"desativar o canil" com "reservar o canil".

> Outro problema que só aparece com banco real: uma consulta que usa o pool de conexões dentro de
> uma transação pede uma segunda conexão e, sob carga, esgota o pool. Aqui isso não acontece por
> construção: os repositórios usam `DatabaseContext.current`, que é a transação em andamento quando
> há uma.

### 5.3 Datas e dinheiro

- **Datas são dias de calendário**, não instantes. Trafegam como `'AAAA-MM-DD'`, são gravadas
  como `DATE` e o driver foi configurado para não convertê-las em `Date` do JavaScript. Isso evita
  o bug clássico de `2025-11-10` virar 09/11 às 20h em Manaus (UTC-4). "Hoje" é calculado no fuso
  do hotel, não no do servidor.
- **Dinheiro é `NUMERIC(10,2)`** no banco e **string decimal** na API (`"80.00"`). Os cálculos são
  feitos em centavos inteiros. Nada de `float`.

## 6. Tratamento de erros

Todas as respostas de erro seguem **Problem Details (RFC 9457)**, com `Content-Type:
application/problem+json`, um `code` estável (o front decide o que fazer por ele, não pelo texto) e
um `requestId` que também aparece no log e no header `X-Request-Id`:

```json
{
  "type": "/problems/hotel-full",
  "title": "Conflito",
  "status": 409,
  "code": "HOTEL_FULL",
  "detail": "O hotel está lotado: não há canis livres em todo o período de 2030-06-24 a 2030-06-26.",
  "instance": "/api/v1/reservations",
  "requestId": "1f0c6b1e-6f0a-4a43-9b0e-2a3c4d5e6f70",
  "checkIn": "2030-06-24",
  "checkOut": "2030-06-26"
}
```

**Convenção de status:**

| Status | Significado                        | Códigos                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------ | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400    | Requisição malformada              | `VALIDATION_FAILED` (com `errors[]` por campo: data inexistente como `2030-02-30`, formato errado, id não numérico, campo desconhecido), `MALFORMED_REQUEST_BODY`, `INVALID_DATE`                                                                                                                                                                                                                                                 |
| 404    | Recurso referenciado não existe    | `OWNER_NOT_FOUND`, `PET_NOT_FOUND` (lista **todos** os ids ausentes), `RESERVATION_NOT_FOUND`, `KENNEL_NOT_FOUND`, `HEALTH_RECORD_NOT_FOUND`, `BREED_NOT_FOUND`, `ROUTE_NOT_FOUND`                                                                                                                                                                                                                                                |
| 409    | Conflito com o estado atual        | `HOTEL_FULL`, `KENNEL_UNAVAILABLE`, `PET_ALREADY_BOOKED`, `RESERVATION_ALREADY_CANCELLED`, `RESERVATION_ALREADY_STARTED`, `EMAIL_ALREADY_IN_USE`, `OWNER_HAS_PETS`, `PET_HAS_RESERVATIONS`, `PET_SHARES_KENNEL`, `KENNEL_HAS_UPCOMING_RESERVATIONS`, `RATE_ALREADY_SCHEDULED`, `BREED_ALREADY_EXISTS`, `BREED_IN_USE`; rede de segurança: `SCHEDULE_CONFLICT`, `DUPLICATE_RESOURCE`, `REFERENTIAL_INTEGRITY`, `CONCURRENT_UPDATE` |
| 413    | Corpo grande demais                | `PAYLOAD_TOO_LARGE`                                                                                                                                                                                                                                                                                                                                                                                                               |
| 422    | Válida, mas viola regra de negócio | `INVALID_STAY_PERIOD`, `CHECK_IN_IN_THE_PAST`, `CHECK_IN_TOO_FAR`, `STAY_TOO_LONG`, `PET_OWNER_MISMATCH`, `TOO_MANY_PETS_PER_KENNEL`, `KENNEL_SHARING_DOGS_ONLY`, `KENNEL_INACTIVE`, `DAILY_RATE_NOT_CONFIGURED`, `RATE_IN_THE_PAST`, `BIRTH_DATE_IN_FUTURE`, `HEALTH_RECORD_IN_FUTURE`, `BREED_NOT_REGISTERED`, `INVALID_DATE_RANGE`; rede de segurança: `INTEGRITY_RULE_VIOLATION`, `VALUE_OUT_OF_RANGE`                        |
| 500    | Erro inesperado                    | `INTERNAL_ERROR`: mensagem genérica para o cliente, stack trace só no log, com o `requestId`                                                                                                                                                                                                                                                                                                                                      |

Erros do banco causados pelos dados que escapem das validações (por exemplo, uma violação de
constraint em corrida) são traduzidos para 4xx por `problem-mapper.ts`. Entradas hostis (ids fora do
intervalo do banco, `null` em campo obrigatório, caractere nulo) têm testes em
`apps/api/test/robustness.e2e-spec.ts`.

## 7. Perguntas para a cliente

Antes de ir para produção, eu validaria estas premissas com a proprietária:

1. **Cobrança:** cobro por noite (saída não conta) ou por dia de calendário (entrada e saída contam)?
   Existe meia-diária para saída tardia?
2. **Gatos e outros animais:** ocupam um dos 15 canis ou há um espaço separado (gatil)? Dois gatos
   do mesmo tutor podem dividir?
3. **"Mesma família":** é "mesmo tutor" ou pode ser, por exemplo, um casal com cadastros separados?
4. **Preço:** é o mesmo para qualquer porte e espécie? Há preço diferente em feriados ou alta temporada?
5. **Cancelamento:** até quando o cliente pode cancelar? Há multa ou sinal não reembolsável?
6. **Saída antecipada:** se o pet sai antes, cobra o período reservado ou só o usado?
7. **Creche (day care):** o "hotel e creche" do nome inclui diárias sem pernoite? Elas ocupam canil?
8. **Pagamento:** precisa registrar sinal, pagamento parcial e forma de pagamento?
9. **Lista de espera:** quando o hotel estiver lotado, vale registrar interessados?
10. **Vacinação obrigatória:** o hotel exige vacinas em dia para aceitar a reserva? (O histórico de
    saúde já permitiria bloquear isso.)
11. **Raça:** deve ser obrigatória? Se sim, "sem raça definida" vira uma opção?

## 8. Próximos passos

Ficaram fora do escopo, mas o modelo já comporta sem retrabalho:

- **Pagamentos:** tabela `payments` (reserva, valor, forma, data), separando o "devido" do "pago",
  que era o problema 8 do modelo original.
- **Check-in e check-out reais** (horário em que o pet chegou e saiu), separados do período reservado.
- **Autenticação e perfis** (recepção × administração) e **auditoria** de quem criou ou cancelou cada reserva.
- **Exigência de vacinas** na reserva, usando `health_records`.
- **Notificações** de entrada e saída para o tutor (WhatsApp/e-mail).
- **Indicadores** além da ocupação: receita por mês, tempo médio de estadia, taxa de cancelamento.
