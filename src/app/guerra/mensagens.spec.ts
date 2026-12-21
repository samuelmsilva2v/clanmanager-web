import { linkDoWhatsapp } from '../core/formatos';
import { GuerraAtual, Pendente } from '../core/modelos';
import { mensagemDoGrupo, mensagemPrivada } from './mensagens';

describe('mensagens da guerra', () => {
  const agora = Date.parse('2026-12-21T12:00:00Z');
  const pendente = (nome: string, contas: [string, number][], ausenteAte: string | null = null) =>
    ({
      nome,
      ausenteAte,
      restantes: contas.reduce((soma, [, n]) => soma + n, 0),
      contas: contas.map(([conta, restantes]) => ({ nome: conta, restantes })),
    }) as Pendente;
  const ana = pendente('Ana', [
    ['Forte', 2],
    ['Mini', 1],
  ]);
  const guerra = {
    fim: '2026-12-21T15:30:00Z',
    nos: { nome: 'Nós', estrelas: 10 },
    eles: { nome: 'Eles', estrelas: 8 },
    pendentes: [
      ana,
      pendente('Beto', [['Beto', 1]]),
      pendente('Caio', [['Caio', 2]], '2027-01-01'),
    ],
  } as GuerraAtual;

  it('lista quem falta, sem cobrar os ausentes', () => {
    expect(mensagemDoGrupo(guerra, agora).split('\n')).toEqual([
      '⚔️ Guerra contra Eles: acaba em 3h 30min!',
      'Placar: Nós 10 x 8 Eles',
      '',
      'Falta atacar:',
      '• Ana: 3 ataques (Forte 2, Mini 1)',
      '• Beto: 1 ataque',
      '',
      'Bora fechar essa guerra! 💪',
    ]);
  });

  it('na Liga, diz o dia', () => {
    expect(mensagemDoGrupo(guerra, agora, 'Liga, dia 3 de 7')).toContain(
      '⚔️ Liga, dia 3 de 7 contra Eles: acaba',
    );
  });

  it('monta a mensagem privada e o link', () => {
    expect(mensagemPrivada(guerra, ana, agora)).toContain('você ainda tem 3 ataques (Forte 2');
    expect(linkDoWhatsapp('a & b\n', '5511')).toBe('https://wa.me/5511?text=a%20%26%20b%0A');
  });
});
