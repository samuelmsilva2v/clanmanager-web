import { falta } from '../core/formatos';
import { GuerraAtual, Pendente } from '../core/modelos';
import { cobraveis, linhaDaMensagem, oQueFalta } from '../core/pendencias';

export function mensagemDoGrupo(guerra: GuerraAtual, agora: number, rotulo = ''): string {
  const { nos, eles } = guerra;
  return [
    `⚔️ ${rotulo || 'Guerra'} contra ${eles.nome}: acaba em ${falta(guerra.fim, agora)}!`,
    `Placar: ${nos.nome} ${nos.estrelas} x ${eles.estrelas} ${eles.nome}`,
    '',
    'Falta atacar:',
    ...cobraveis(guerra.pendentes).map(linhaDaMensagem),
    '',
    'Bora fechar essa guerra! 💪',
  ].join('\n');
}

export const mensagemPrivada = (guerra: GuerraAtual, pessoa: Pendente, agora: number) =>
  `Oi, ${pessoa.nome}! A guerra acaba em ${falta(guerra.fim, agora)} e você ainda tem ${oQueFalta(pessoa)}. Consegue atacar?`;
