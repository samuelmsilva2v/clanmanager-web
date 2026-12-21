import { plural } from './formatos';
import { Pendente } from './modelos';

/** "3 ataques (Lobo 2, Mini 1)"; as contas só aparecem quando são várias. */
export const oQueFalta = ({ restantes, contas }: Pendente) =>
  plural(restantes, 'ataque', 'ataques') +
  (contas.length > 1 ? ` (${contas.map((c) => `${c.nome} ${c.restantes}`).join(', ')})` : '');

/** Quem avisou ausência aparece na tela, mas não é cobrado. */
export const cobraveis = (pendentes: Pendente[]) => pendentes.filter((p) => !p.ausenteAte);

export const totalDeAtaques = (pendentes: Pendente[]) =>
  pendentes.reduce((soma, p) => soma + p.restantes, 0);

export const linhaDaMensagem = (p: Pendente) => `• ${p.nome}: ${oQueFalta(p)}`;
