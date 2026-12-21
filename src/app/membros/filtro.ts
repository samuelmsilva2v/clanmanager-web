import { semAcento } from '../core/formatos';
import { Pessoa, Situacao } from '../core/modelos';

export type Filtro = Situacao | 'ALERTA' | null;

/** Pessoas que passam no filtro e cujo nome, conta ou tag contém o texto. */
export function filtrar(pessoas: Pessoa[], busca: string, filtro: Filtro): Pessoa[] {
  const texto = semAcento(busca.trim());
  return pessoas.filter(
    (p) =>
      (!filtro || (filtro === 'ALERTA' ? p.alertas.length > 0 : p.situacao === filtro)) &&
      [p.nome, ...p.contas.flatMap((c) => [c.nome, c.tag])].some((t) =>
        semAcento(t).includes(texto),
      ),
  );
}
