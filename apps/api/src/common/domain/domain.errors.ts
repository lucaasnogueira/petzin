/**
 * Erros de domínio carregam um `code` estável, que o front-end usa para decidir o que mostrar.
 * Eles não conhecem HTTP: a camada `http` traduz o `kind` para um status.
 */
export type DomainErrorKind = 'NOT_FOUND' | 'CONFLICT' | 'BUSINESS_RULE';

export abstract class DomainError extends Error {
  abstract readonly kind: DomainErrorKind;

  constructor(
    readonly code: string,
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** A operação conflita com o estado atual (hotel lotado, pet já hospedado). */
export class ConflictError extends DomainError {
  readonly kind = 'CONFLICT';
}

/** O pedido é válido, mas viola uma regra de negócio (saída antes da entrada). */
export class BusinessRuleError extends DomainError {
  readonly kind = 'BUSINESS_RULE';
}

const ENTITIES = {
  OWNER: 'Tutor',
  PET: 'Pet',
  BREED: 'Raça',
  RESERVATION: 'Reserva',
  KENNEL: 'Canil',
  HEALTH_RECORD: 'Registro de saúde',
} as const;

/** O recurso referenciado não existe. */
export class NotFoundError extends DomainError {
  readonly kind = 'NOT_FOUND';

  constructor(entity: keyof typeof ENTITIES, ...ids: number[]) {
    super(
      `${entity}_NOT_FOUND`,
      ids.length === 1
        ? `${ENTITIES[entity]} com id ${ids[0]} não encontrado(a).`
        : `${ENTITIES[entity]}: ids não encontrados: ${ids.join(', ')}.`,
      { ids },
    );
  }
}
