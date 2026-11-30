import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { buildOwner } from '@/test/builders';
import { jsonResponse, lastBody, mockApi } from '@/test/http';
import { renderWithProviders } from '@/test/render';
import { OwnerForm } from './OwnerForm';

describe('OwnerForm', () => {
  afterEach(() => vi.restoreAllMocks());

  it('valida no cliente antes de chamar a API', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    renderWithProviders(<OwnerForm onSaved={vi.fn()} />);

    await userEvent.type(screen.getByLabelText(/telefone/i), '123');
    await userEvent.click(screen.getByRole('button', { name: /cadastrar tutor/i }));

    expect(await screen.findByText('Informe o nome')).toBeInTheDocument();
    expect(screen.getByText(/informe ddd \+ número/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('envia o telefone só com dígitos e devolve o tutor salvo', async () => {
    const saved = { id: 7, name: 'Ana', phone: '92999998888', email: null, petsCount: 0, pets: [] };
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(saved, 201));
    const onSaved = vi.fn();
    renderWithProviders(<OwnerForm onSaved={onSaved} />);

    await userEvent.type(screen.getByLabelText(/nome/i), 'Ana');
    await userEvent.type(screen.getByLabelText(/telefone/i), '(92) 99999-8888');
    await userEvent.click(screen.getByRole('button', { name: /cadastrar tutor/i }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved));
    expect(lastBody(fetchMock, 'POST')).toEqual({
      name: 'Ana',
      phone: '92999998888',
      email: null,
    });
  });

  it('mostra o erro de conflito da API (e-mail já usado)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(
        {
          type: '/problems/email-already-in-use',
          title: 'Conflito',
          status: 409,
          code: 'EMAIL_ALREADY_IN_USE',
          detail: 'O e-mail a@a.com já está em uso por outro tutor.',
        },
        409,
      ),
    );
    renderWithProviders(<OwnerForm onSaved={vi.fn()} />);

    await userEvent.type(screen.getByLabelText(/nome/i), 'Ana');
    await userEvent.type(screen.getByLabelText(/telefone/i), '92999998888');
    await userEvent.type(screen.getByLabelText(/e-mail/i), 'a@a.com');
    await userEvent.click(screen.getByRole('button', { name: /cadastrar tutor/i }));

    expect(await screen.findByText(/já está em uso/i)).toBeInTheDocument();
  });

  it('leva erros de campo do servidor para o input correspondente', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(
        {
          type: '/problems/validation-failed',
          title: 'Requisição inválida',
          status: 400,
          code: 'VALIDATION_FAILED',
          detail: 'Um ou mais campos da requisição são inválidos.',
          errors: [{ field: 'email', messages: ['email deve ser um e-mail válido'] }],
        },
        400,
      ),
    );
    renderWithProviders(<OwnerForm onSaved={vi.fn()} />);

    await userEvent.type(screen.getByLabelText(/nome/i), 'Ana');
    await userEvent.type(screen.getByLabelText(/telefone/i), '92999998888');
    await userEvent.click(screen.getByRole('button', { name: /cadastrar tutor/i }));

    expect(await screen.findByText('email deve ser um e-mail válido')).toBeInTheDocument();
    expect(screen.getByLabelText(/e-mail/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('editar sem mexer no telefone não altera o número, mesmo com código do país', async () => {
    const owner = buildOwner({ id: 3, name: 'Ana', phone: '559233334444' });
    const api = mockApi({ 'PATCH /owners/3': owner });
    const onSaved = vi.fn();
    renderWithProviders(<OwnerForm owner={owner} onSaved={onSaved} />);

    await userEvent.click(screen.getByRole('button', { name: /salvar/i }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(lastBody(api, 'PATCH')).toMatchObject({ phone: '559233334444' });
  });
});
