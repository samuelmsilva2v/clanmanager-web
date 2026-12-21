import { Mudanca } from '../core/modelos';
import { descrever, movimento, porDia } from './linha-do-tempo';

describe('linha do tempo', () => {
  const m = (tipo: Mudanca['tipo'], detectadaEm: string, extra: Partial<Mudanca> = {}) =>
    ({
      tipo,
      detectadaEm,
      conta: { nome: 'Lobo', tag: '#AB' },
      pessoa: null,
      de: null,
      para: null,
      ...extra,
    }) as Mudanca;
  const todas = [
    m('SAIU', '2026-12-21T15:00:00Z', { pessoa: 'João' }),
    m('PROMOVIDO', '2026-12-21T14:00:00Z', { de: 'member', para: 'admin' }),
    m('NOME', '2026-12-20T14:00:00Z', { de: 'Antigo', para: 'Lobo' }),
    m('ENTROU', '2026-11-01T14:00:00Z'),
  ];

  it('agrupa por dia, filtra e busca por pessoa e nome antigo', () => {
    expect(porDia(todas, 'TODAS', '').map((d) => d.lista.length)).toEqual([2, 1, 1]);
    expect(porDia(todas, 'CARGOS', '')).toHaveLength(1);
    expect(porDia(todas, 'TODAS', 'joao')[0].lista[0].tipo).toBe('SAIU');
    expect(porDia(todas, 'TODAS', 'antigo')[0].lista[0].tipo).toBe('NOME');
  });

  it('conta só os últimos 30 dias', () => {
    expect(movimento(todas, Date.parse('2026-12-21T16:00:00Z'))).toEqual({
      entradas: 0,
      saidas: 1,
      saldo: -1,
    });
  });

  it('traduz os cargos', () => {
    expect(descrever(todas[1])).toBe('Promoção: Membro → Ancião');
  });
});
