/**
 * Cliente HTTP mínimo sobre fetch. Toda resposta de erro da API segue Problem Details
 * (RFC 9457); aqui ela vira um ApiError tipado, que os componentes exibem sem
 * precisar conhecer status HTTP.
 */
interface FieldError {
  field: string;
  messages: string[];
}

interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  code: string;
  instance?: string;
  requestId?: string;
  errors?: FieldError[];
  [extension: string]: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldError[];
  readonly requestId?: string;

  constructor(readonly problem: ProblemDetails) {
    super(problem.detail);
    this.name = 'ApiError';
    this.status = problem.status;
    this.code = problem.code;
    this.fieldErrors = problem.errors ?? [];
    this.requestId = problem.requestId;
  }

  /** Mensagens do campo informado (para exibir embaixo do input). */
  messagesFor(field: string): string[] {
    return this.fieldErrors
      .filter((error) => error.field === field)
      .flatMap((error) => error.messages);
  }
}

const API_BASE = '/api/v1';
const GATEWAY_ERRORS = [502, 503, 504];

type QueryValue = string | number | boolean | undefined | null;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

export function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const search = params.toString();
  return `${API_BASE}${path}${search ? `?${search}` : ''}`;
}

export async function http<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers: options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError({
      type: 'about:blank',
      title: 'Sem conexão',
      status: 0,
      code: 'NETWORK_ERROR',
      detail: 'Não foi possível falar com o servidor. Verifique se a API está no ar.',
    });
  }

  if (response.status === 204) return undefined as T;

  const payload: unknown = await response.json().catch(() => undefined);
  if (!response.ok) throw new ApiError(toProblem(payload, response));
  return payload as T;
}

function toProblem(payload: unknown, response: Response): ProblemDetails {
  if (payload && typeof payload === 'object' && 'code' in payload && 'detail' in payload) {
    return payload as ProblemDetails;
  }
  // O proxy respondeu no lugar da API.
  if (GATEWAY_ERRORS.includes(response.status)) {
    return {
      type: 'about:blank',
      title: 'Sistema indisponível',
      status: response.status,
      code: 'API_UNAVAILABLE',
      detail: 'O sistema está fora do ar no momento. Tente de novo em alguns instantes.',
    };
  }
  return {
    type: 'about:blank',
    title: response.statusText || 'Erro',
    status: response.status,
    code: 'UNEXPECTED_RESPONSE',
    detail: `O servidor respondeu ${response.status} de forma inesperada.`,
  };
}
