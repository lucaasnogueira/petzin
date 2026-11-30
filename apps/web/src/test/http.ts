export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': status >= 400 ? 'application/problem+json' : 'application/json' },
  });
}

/** Simula a API: cada rota ("MÉTODO /caminho", sem query) devolve um corpo. */
export function mockApi(routes: Record<string, unknown>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const path = (input as string).split('?')[0].replace('/api/v1', '');
    const route = `${init?.method ?? 'GET'} ${path}`;
    if (!(route in routes)) return Promise.reject(new Error(`Rota não simulada: ${route}`));
    return Promise.resolve(jsonResponse(routes[route]));
  });
}

/** Corpo JSON enviado na última chamada com o método informado. */
export function lastBody(fetchMock: ReturnType<typeof mockApi>, method: string): unknown {
  const call = fetchMock.mock.calls.findLast(([, init]) => init?.method === method);
  return JSON.parse(call?.[1]?.body as string);
}
