import { uniqueNames } from './unique-names';

describe('uniqueNames', () => {
  it('ignora repetidos que só mudam maiúsculas, mantendo a primeira grafia', () => {
    expect(uniqueNames(['Pug', 'pug', 'Akita', 'PUG'])).toEqual(['Pug', 'Akita']);
  });
});
