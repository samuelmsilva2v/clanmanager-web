import { semAcento } from '../core/formatos';
import { Pessoa, Situacao } from '../core/modelos';

/** Pessoas na situação pedida cujo nome, conta ou tag contém o texto. */
export function filtrar(pessoas: Pessoa[], busca: string, situacao: Situacao | null): Pessoa[] {
  const texto = semAcento(busca.trim());
  return pessoas.filter(
    (p) =>
      (!situacao || p.situacao === situacao) &&
      [p.nome, ...p.contas.flatMap((c) => [c.nome, c.tag])].some((t) =>
        semAcento(t).includes(texto),
      ),
  );
}
