import { mergeNames, splitNames } from './split-names';

describe('split-names', () => {
  it('separa por vírgula, ponto e vírgula, tabulação e linha', () => {
    expect(splitNames(' Pug, Akita;Boxer\n\nBorder   Collie\tBeagle,')).toEqual([
      'Pug',
      'Akita',
      'Boxer',
      'Border Collie',
      'Beagle',
    ]);
  });

  it('junta sem repetir, ignorando maiúsculas', () => {
    expect(mergeNames(['Pug'], ['PUG', 'Akita', 'akita'])).toEqual(['Pug', 'Akita']);
  });
});
