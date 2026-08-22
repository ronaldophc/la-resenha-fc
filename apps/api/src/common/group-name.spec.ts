import { normalizeGroupName } from './group-name';

describe('normalizeGroupName', () => {
  it('trata vazio, espaços e nulo como "sem grupo"', () => {
    expect(normalizeGroupName(null)).toBeNull();
    expect(normalizeGroupName(undefined)).toBeNull();
    expect(normalizeGroupName('')).toBeNull();
    expect(normalizeGroupName('   ')).toBeNull();
  });

  it('remove o prefixo "Grupo" em qualquer caixa', () => {
    expect(normalizeGroupName('Grupo B')).toBe('B');
    expect(normalizeGroupName('grupo b')).toBe('B');
    expect(normalizeGroupName('GRUPO B')).toBe('B');
    expect(normalizeGroupName('Grupos B')).toBe('B');
  });

  it('normaliza caixa e espaços sobrando', () => {
    expect(normalizeGroupName('  b  ')).toBe('B');
    expect(normalizeGroupName('b')).toBe('B');
    expect(normalizeGroupName('Grupo   B')).toBe('B');
  });

  it('faz "B" e "Grupo B" convergirem — era a causa da tabela zerada', () => {
    expect(normalizeGroupName('B')).toBe(normalizeGroupName('Grupo B'));
  });

  it('preserva nomes de grupo que não são só uma letra', () => {
    expect(normalizeGroupName('Único')).toBe('ÚNICO');
    expect(normalizeGroupName('Grupo da Morte')).toBe('DA MORTE');
  });

  it('não engole o valor quando "grupo" é o nome inteiro', () => {
    expect(normalizeGroupName('Grupo')).toBe('GRUPO');
  });
});
