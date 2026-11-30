import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Combobox, type ComboboxProps } from './Combobox';

const options = [
  { value: 'a', label: 'São Bernardo' },
  { value: 'b', label: 'Poodle' },
  { value: 'c', label: 'Pug' },
];

function Example(props: Partial<ComboboxProps>) {
  const [value, setValue] = useState('');
  return (
    <>
      <Combobox
        aria-label="Raça"
        value={value}
        onChange={setValue}
        options={options}
        clearable
        {...props}
      />
      <output>{value}</output>
    </>
  );
}

const input = () => screen.getByRole('combobox');
const labels = () => screen.queryAllByRole('option').map((option) => option.textContent);

describe('Combobox', () => {
  it('filtra sem depender de acento e escolhe com Enter', async () => {
    render(<Example />);
    await userEvent.type(input(), 'sao');
    expect(labels()).toEqual(['São Bernardo']);
    await userEvent.keyboard('{Enter}');
    expect(input()).toHaveValue('São Bernardo');
    expect(screen.getByRole('status')).toHaveTextContent('a');
    expect(labels()).toEqual([]);
  });

  it('navega pelas setas e Esc fecha sem mudar o valor', async () => {
    render(<Example />);
    await userEvent.click(input());
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(input()).toHaveValue('Pug');

    await userEvent.click(input());
    await userEvent.keyboard('poo{Escape}');
    expect(input()).toHaveValue('Pug');
  });

  it('limpa o valor', async () => {
    render(<Example />);
    await userEvent.type(input(), 'pug{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(input()).toHaveValue('');
  });

  it('oferece criar só o que ainda não existe', async () => {
    const onCreate = vi.fn();
    render(<Example create={{ label: (text) => `Criar ${text}`, onCreate }} />);
    await userEvent.type(input(), 'poodle');
    expect(labels()).toEqual(['Poodle']);
    await userEvent.clear(input());
    await userEvent.type(input(), 'Caramelo{Enter}');
    expect(onCreate).toHaveBeenCalledWith('Caramelo');
  });

  it('com busca remota, Enter espera o resultado chegar', async () => {
    const onSearch = vi.fn();
    const remote = { onSearch, isLoading: true, hasMore: false, onLoadMore: vi.fn() };
    const { rerender } = render(<Example remote={remote} />);
    await userEvent.type(input(), 'pu{Enter}');
    expect(onSearch).toHaveBeenLastCalledWith('pu');
    expect(screen.getByRole('status')).toHaveTextContent('');
    rerender(<Example remote={{ ...remote, isLoading: false }} />);
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('a');
  });
});
