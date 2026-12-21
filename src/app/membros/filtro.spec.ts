import { Pessoa } from '../core/modelos';
import { filtrar } from './filtro';

describe('filtrar', () => {
  const pessoa = (nome: string, situacao: Pessoa['situacao'], conta: string) =>
    ({
      nome,
      situacao,
      contas: [{ nome: conta, tag: '#' + conta.toUpperCase() }],
    }) as unknown as Pessoa;
  const todas = [pessoa('João', 'ATIVO', 'Lobo'), pessoa('Ana', 'AUSENTE', 'Sniper')];
  const nomes = (busca: string, situacao: Pessoa['situacao'] | null = null) =>
    filtrar(todas, busca, situacao).map((p) => p.nome);

  it('busca por nome sem acento, conta e tag', () => {
    expect(nomes('joao')).toEqual(['João']);
    expect(nomes('snip')).toEqual(['Ana']);
    expect(nomes('#lobo')).toEqual(['João']);
  });

  it('combina situação e busca', () => {
    expect(nomes('', 'AUSENTE')).toEqual(['Ana']);
    expect(nomes('joao', 'AUSENTE')).toEqual([]);
  });
});
