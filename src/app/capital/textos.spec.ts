import { Pendente, Raide } from '../core/modelos';
import { mensagemDoGrupo, nomeDaLiga } from './textos';

describe('textos da Capital', () => {
  it('traduz a liga', () => {
    expect(nomeDaLiga('Titan League III')).toBe('Liga Titã III');
    expect(nomeDaLiga('Legend League')).toBe('Liga Lendária');
    expect(nomeDaLiga('Unranked')).toBe('Sem liga');
    expect(nomeDaLiga('Nova League I')).toBe('Nova League I');
  });

  it('separa quem não atacou de quem ainda tem ataque, sem os ausentes', () => {
    const p = (nome: string, feitos: number, restantes: number, ausenteAte: string | null = null) =>
      ({ nome, feitos, restantes, ausenteAte, contas: [{}] }) as Pendente;
    const raide = { fim: '2027-01-11T07:00:00Z', ouro: 1950 } as Raide;
    const agora = Date.parse('2027-01-11T05:00:00Z');
    const texto = mensagemDoGrupo(
      raide,
      [p('Ana', 0, 5), p('Beto', 5, 1), p('Caio', 0, 5, 'x')],
      agora,
    );
    expect(texto.split('\n')).toEqual([
      '🏰 Raide da Capital: acaba em 2h 0min!',
      'Já saqueamos 1.950 de ouro.',
      '',
      'Não atacou ainda:',
      '• Ana: 5 ataques',
      '',
      'Ainda tem ataque:',
      '• Beto: 1 ataque',
      '',
      'Bora fechar todos os ataques! 💪',
    ]);
    expect(mensagemDoGrupo(raide, [p('Beto', 5, 1)], agora)).not.toContain('Não atacou');
  });
});
