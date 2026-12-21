import { mes } from '../core/formatos';
import { SorteioRealizado } from '../core/modelos';

const lista = (nomes: string[]) => nomes.map((n) => `• ${n}`);

export const mensagemDosAptos = (anoMes: string, nomes: string[]) =>
  [
    `🎟️ Sorteio do Passe Dourado de ${mes(anoMes)}`,
    '',
    `Quem está concorrendo (${nomes.length}):`,
    ...lista(nomes),
    '',
    'Boa sorte! 🍀',
  ].join('\n');

export const mensagemDoResultado = (sorteio: SorteioRealizado) =>
  [
    `🏆 O Passe Dourado de ${mes(sorteio.mes)} vai para ${sorteio.vencedor}! Parabéns! 🎉`,
    '',
    `Participaram (${sorteio.participantes.length}):`,
    ...lista(sorteio.participantes),
  ].join('\n');
