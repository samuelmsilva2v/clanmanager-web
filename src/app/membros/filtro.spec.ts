import { Pessoa } from '../core/modelos';
import { Filtro, filtrar } from './filtro';

describe('filtrar', () => {
  const pessoa = (nome: string, situacao: Pessoa['situacao'], conta: string) =>
    ({
      nome,
      situacao,
      alertas: nome === 'Ana' ? ['x'] : [],
      contas: [{ nome: conta, tag: '#' + conta.toUpperCase() }],
    }) as unknown as Pessoa;
  const todas = [pessoa('João', 'ATIVO', 'Lobo'), pessoa('Ana', 'AUSENTE', 'Sniper')];
  const nomes = (busca: string, filtro: Filtro = null) =>
    filtrar(todas, busca, filtro).map((p) => p.nome);

  it('busca por nome sem acento, conta e tag', () => {
    expect(nomes('joao')).toEqual(['João']);
    expect(nomes('snip')).toEqual(['Ana']);
    expect(nomes('#lobo')).toEqual(['João']);
  });

  it('filtra quem tem alerta', () => {
    expect(nomes('', 'ALERTA')).toEqual(['Ana']);
  });

  it('combina situação e busca', () => {
    expect(nomes('', 'AUSENTE')).toEqual(['Ana']);
    expect(nomes('joao', 'AUSENTE')).toEqual([]);
  });
});
