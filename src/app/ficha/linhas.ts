import { data, mes, numero } from '../core/formatos';
import { Historico, NoMes } from '../core/modelos';

export type Aba = keyof Historico;

export interface Linha {
  titulo: string;
  detalhe: string;
  valor: string;
  /** Ataques que sobraram num evento encerrado. */
  faltou: boolean;
}

const estrelas = (n: number, destruicao: number) =>
  `${n} ${n === 1 ? 'estrela' : 'estrelas'} · ${destruicao}% em média`;

const noMes =
  (unidade: string) =>
  (item: NoMes): Linha => ({
    titulo: mes(item.mes),
    detalhe: item.conta,
    valor: `${numero(item.total)} ${unidade}`,
    faltou: false,
  });

/** O histórico de uma aba, já em texto. */
export function linhas(historico: Historico, aba: Aba, agora = Date.now()): Linha[] {
  switch (aba) {
    case 'guerras':
      return historico.guerras.map((g) => {
        const emAndamento = !g.encerrada && Date.parse(g.fim) > agora;
        const parcial = !g.encerrada && !emAndamento;
        return {
          titulo: `contra ${g.adversario}`,
          detalhe:
            `${g.conta} · ${data(g.fim)} · ${g.ataques} de ${g.limite} ataques` +
            (emAndamento ? ' · em andamento' : parcial ? ' · dados parciais' : ''),
          valor: estrelas(g.estrelas, g.destruicaoMedia),
          faltou: g.encerrada && g.ataques < g.limite,
        };
      });
    case 'liga':
      return historico.liga.map((l) => ({
        titulo: mes(l.temporada),
        detalhe: `${l.conta} · ${l.ataques} ${l.ataques === 1 ? 'ataque' : 'ataques'} em ${l.dias} ${l.dias === 1 ? 'dia' : 'dias'}`,
        valor: estrelas(l.estrelas, l.destruicaoMedia),
        faltou: false,
      }));
    case 'raides':
      return historico.raides.map((r) => ({
        titulo: `Raide de ${data(r.inicio)}`,
        detalhe: `${r.conta} · ${r.ataques} de ${r.limite} ataques`,
        valor: `${numero(r.ouro)} de ouro`,
        faltou: r.ataques === 0,
      }));
    case 'jogos':
      return historico.jogos.map(noMes('pontos'));
    case 'doacoes':
      return historico.doacoes.map(noMes('doadas'));
  }
}
