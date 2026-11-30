import { jsonResponse } from '@/test/http';
import { ApiError, buildUrl, http } from './http';

describe('buildUrl', () => {
  it('ignora parâmetros vazios e codifica os demais', () => {
    expect(
      buildUrl('/owners', { search: 'joão silva', page: 2, ownerId: undefined, species: '' }),
    ).toBe('/api/v1/owners?search=jo%C3%A3o+silva&page=2');
  });
});

describe('http', () => {
  afterEach(() => vi.restoreAllMocks());

  it('converte Problem Details em ApiError com código e erros de campo', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(
        {
          type: '/problems/validation-failed',
          title: 'Requisição inválida',
          status: 400,
          code: 'VALIDATION_FAILED',
          detail: 'Um ou mais campos da requisição são inválidos.',
          requestId: 'abc-123',
          errors: [{ field: 'phone', messages: ['phone deve ter de 10 a 13 dígitos'] }],
        },
        400,
      ),
    );

    const error = await http('/owners', { method: 'POST', body: {} }).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.code).toBe('VALIDATION_FAILED');
    expect(apiError.requestId).toBe('abc-123');
    expect(apiError.messagesFor('phone')).toEqual(['phone deve ter de 10 a 13 dígitos']);
    expect(apiError.messagesFor('name')).toEqual([]);
  });

  it('trata falha de rede como ApiError NETWORK_ERROR', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(http('/owners')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
  });

  it('trata resposta de erro fora do padrão sem quebrar', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html>Teapot</html>', { status: 418 }),
    );
    await expect(http('/owners')).rejects.toMatchObject({
      code: 'UNEXPECTED_RESPONSE',
      status: 418,
    });
  });

  it.each([502, 503, 504])('explica quando o proxy responde %d no lugar da API', async (status) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html>Gateway</html>', { status }),
    );
    await expect(http('/owners')).rejects.toMatchObject({ code: 'API_UNAVAILABLE', status });
  });

  it('retorna undefined em 204 e envia JSON no corpo', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 204 }));
    await expect(http('/owners/1', { method: 'DELETE' })).resolves.toBeUndefined();

    fetchMock.mockResolvedValue(jsonResponse({ id: 1 }, 201));
    await http('/owners', { method: 'POST', body: { name: 'Ana' } });
    expect(fetchMock).toHaveBeenLastCalledWith(
      '/api/v1/owners',
      expect.objectContaining({
        method: 'POST',
        body: '{"name":"Ana"}',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
  });
});
