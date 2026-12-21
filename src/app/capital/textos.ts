import { falta, numero } from '../core/formatos';
import { Pendente, Raide } from '../core/modelos';
import { cobraveis, linhaDaMensagem, oQueFalta } from '../core/pendencias';

/** A API responde em inglês; um distrito novo aparece com o nome original. */
export const DISTRITOS: Record<number, string> = {
  70000000: 'Pico da Capital',
  70000001: 'Acampamento Bárbaro',
  70000002: 'Vale dos Magos',
  70000003: 'Lagoa dos Balões',
  70000004: 'Oficina do Construtor',
  70000005: 'Penhascos do Dragão',
  70000006: 'Pedreira do Golem',
  70000007: 'Parque dos Esqueletos',
  70000008: 'Minas dos Goblins',
};

const LIGAS: Record<string, string> = {
  Bronze: 'Bronze',
  Silver: 'Prata',
  Gold: 'Ouro',
  Crystal: 'Cristal',
  Master: 'Mestre',
  Champion: 'Campeão',
  Titan: 'Titã',
  Legend: 'Lendária',
};

/** "Titan League III" → "Liga Titã III" */
export function nomeDaLiga(liga: string): string {
  if (!liga || liga === 'Unranked') return 'Sem liga';
  const [, nome, divisao] = /^(\w+) League ?(\w*)$/.exec(liga) ?? [];
  return LIGAS[nome] ? `Liga ${LIGAS[nome]} ${divisao}`.trim() : liga;
}

export const naoAtacaram = (pendentes: Pendente[]) => pendentes.filter((p) => p.feitos === 0);
export const aindaTem = (pendentes: Pendente[]) => pendentes.filter((p) => p.feitos > 0);

export function mensagemDoGrupo(raide: Raide, pendentes: Pendente[], agora: number): string {
  const grupo = (titulo: string, pessoas: Pendente[]) =>
    pessoas.length ? ['', titulo, ...pessoas.map(linhaDaMensagem)] : [];
  const cobrar = cobraveis(pendentes);
  return [
    `🏰 Raide da Capital: acaba em ${falta(raide.fim, agora)}!`,
    `Já saqueamos ${numero(raide.ouro)} de ouro.`,
    ...grupo('Não atacou ainda:', naoAtacaram(cobrar)),
    ...grupo('Ainda tem ataque:', aindaTem(cobrar)),
    '',
    'Bora fechar todos os ataques! 💪',
  ].join('\n');
}

export const mensagemPrivada = (raide: Raide, pessoa: Pendente, agora: number) =>
  `Oi, ${pessoa.nome}! A raide da Capital acaba em ${falta(raide.fim, agora)} e você ainda tem ${oQueFalta(pessoa)}. Consegue atacar?`;
