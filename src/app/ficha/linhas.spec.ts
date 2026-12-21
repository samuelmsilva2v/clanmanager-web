import { Historico } from '../core/modelos';
import { linhas } from './linhas';

describe('linhas do histórico', () => {
  const guerra = {
    conta: 'Ana',
    adversario: 'Rivais',
    fim: '2026-12-20T12:00:00Z',
    encerrada: true,
    ataques: 1,
    limite: 2,
    estrelas: 1,
    destruicaoMedia: 80,
  };
  const historico = (guerras: Historico['guerras']): Historico => ({
    guerras,
    liga: [],
    raides: [],
    jogos: [{ conta: 'Ana', mes: '2026-12', total: 4000 }],
    doacoes: [],
  });
  const antes = Date.parse('2026-12-20T00:00:00Z');
  const depois = Date.parse('2026-12-21T00:00:00Z');

  it('só acusa ataque faltando em guerra encerrada', () => {
    const aberta = { ...guerra, encerrada: false };
    expect(linhas(historico([guerra]), 'guerras', depois)[0].faltou).toBe(true);
    expect(linhas(historico([aberta]), 'guerras', antes)[0].faltou).toBe(false);
    expect(linhas(historico([aberta]), 'guerras', antes)[0].detalhe).toContain('em andamento');
    expect(linhas(historico([aberta]), 'guerras', depois)[0].detalhe).toContain('dados parciais');
  });

  it('mostra o total do mês', () => {
    expect(linhas(historico([]), 'jogos')[0]).toMatchObject({
      titulo: 'dezembro de 2026',
      valor: '4.000 pontos',
    });
  });
});
