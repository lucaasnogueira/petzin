import { normalizeText } from './text';

describe('normalizeText', () => {
  it('apara as pontas, colapsa espaços e descarta o caractere nulo', () => {
    expect(normalizeText('  Carlos \t  Almeida\0 ')).toBe('Carlos Almeida');
    expect(normalizeText('linha 1\nlinha 2')).toBe('linha 1 linha 2');
  });

  it('preserva quebras de linha em textos longos', () => {
    expect(normalizeText('linha 1\r\nlinha   2 ', { multiline: true })).toBe('linha 1\nlinha 2');
  });
});
