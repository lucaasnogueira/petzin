import { closePanel, pushPanel, type StackEntry } from './panel-stack';

const owner: StackEntry = { key: 1, panel: { type: 'owner', id: 1 } };
const pet: StackEntry = { key: 2, panel: { type: 'pet', id: 1 } };
const form: StackEntry = { key: 3, panel: { type: 'new-pet', ownerId: 1 } };

describe('panel-stack', () => {
  it('empilha mantendo o que já estava aberto', () => {
    expect(pushPanel([owner], pet)).toEqual([owner, pet]);
  });

  it('volta para o detalhe já aberto em vez de duplicar', () => {
    const again: StackEntry = { key: 9, panel: { type: 'owner', id: 1 } };
    expect(pushPanel([owner, pet], again)).toEqual([owner]);
  });

  it('permite abrir o mesmo formulário de novo', () => {
    expect(pushPanel([form], { ...form, key: 4 })).toHaveLength(2);
  });

  it('fecha o painel e os que vieram dele', () => {
    expect(closePanel([owner, pet, form], 2)).toEqual([owner]);
    expect(closePanel([owner], 99)).toEqual([owner]);
  });
});
