import { joinNames } from './join-names';

describe('joinNames', () => {
  it('formata nomes em português', () => {
    expect(joinNames([{ name: 'Rex' }])).toBe('Rex');
    expect(joinNames([{ name: 'Rex' }, { name: 'Bolinha' }])).toBe('Rex e Bolinha');
    expect(joinNames([{ name: 'Rex' }, { name: 'Bolinha' }, { name: 'Thor' }])).toBe(
      'Rex, Bolinha e Thor',
    );
  });
});
