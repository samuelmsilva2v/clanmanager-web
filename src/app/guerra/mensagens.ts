import { falta, plural } from '../core/formatos';
import { GuerraAtual, Pendente } from '../core/modelos';

const ataques = (n: number) => plural(n, 'ataque', 'ataques');

/** "3 ataques (Lobo 2, Mini 1)"; as contas só aparecem quando são várias. */
const oQueFalta = ({ restantes, contas }: Pendente) =>
  ataques(restantes) +
  (contas.length > 1 ? ` (${contas.map((c) => `${c.nome} ${c.restantes}`).join(', ')})` : '');

/** Quem avisou ausência aparece na tela, mas não é cobrado. */
export const cobraveis = (guerra: GuerraAtual) => guerra.pendentes.filter((p) => !p.ausenteAte);

export function mensagemDoGrupo(guerra: GuerraAtual, agora: number): string {
  const { nos, eles } = guerra;
  return [
    `⚔️ Guerra contra ${eles.nome}: acaba em ${falta(guerra.fim, agora)}!`,
    `Placar: ${nos.nome} ${nos.estrelas} x ${eles.estrelas} ${eles.nome}`,
    '',
    'Falta atacar:',
    ...cobraveis(guerra).map((p) => `• ${p.nome}: ${oQueFalta(p)}`),
    '',
    'Bora fechar essa guerra! 💪',
  ].join('\n');
}

export const mensagemPrivada = (guerra: GuerraAtual, pessoa: Pendente, agora: number) =>
  `Oi, ${pessoa.nome}! A guerra acaba em ${falta(guerra.fim, agora)} e você ainda tem ${oQueFalta(pessoa)}. Consegue atacar?`;
