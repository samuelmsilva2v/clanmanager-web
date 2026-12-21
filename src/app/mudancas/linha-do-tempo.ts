import { data, nomeDoCargo, semAcento } from '../core/formatos';
import { Mudanca } from '../core/modelos';

export type Filtro = 'TODAS' | 'MEMBROS' | 'CARGOS' | 'NOMES';

const FILTRO_DO_TIPO: Record<Mudanca['tipo'], Filtro> = {
  ENTROU: 'MEMBROS',
  SAIU: 'MEMBROS',
  PROMOVIDO: 'CARGOS',
  REBAIXADO: 'CARGOS',
  NOME: 'NOMES',
};

/** Agrupa por dia o que passa no filtro e na busca; espera da mais recente para a mais antiga. */
export function porDia(mudancas: Mudanca[], filtro: Filtro, busca: string) {
  const texto = semAcento(busca.trim());
  const dias = new Map<string, Mudanca[]>();
  for (const m of mudancas) {
    const passa =
      (filtro === 'TODAS' || FILTRO_DO_TIPO[m.tipo] === filtro) &&
      [m.conta.nome, m.conta.tag, m.pessoa ?? '', m.tipo === 'NOME' ? m.de! : ''].some((t) =>
        semAcento(t).includes(texto),
      );
    if (!passa) continue;
    const dia = data(m.detectadaEm);
    dias.set(dia, [...(dias.get(dia) ?? []), m]);
  }
  return [...dias].map(([dia, lista]) => ({ dia, lista }));
}

/** Entradas e saídas dos últimos 30 dias. */
export function movimento(mudancas: Mudanca[], agora: number) {
  const recentes = mudancas.filter((m) => Date.parse(m.detectadaEm) > agora - 30 * 86_400_000);
  const entradas = recentes.filter((m) => m.tipo === 'ENTROU').length;
  const saidas = recentes.filter((m) => m.tipo === 'SAIU').length;
  return { entradas, saidas, saldo: entradas - saidas };
}

export function descrever(m: Mudanca): string {
  switch (m.tipo) {
    case 'ENTROU':
      return 'Entrou no clã';
    case 'SAIU':
      return 'Saiu do clã';
    case 'PROMOVIDO':
      return `Promoção: ${nomeDoCargo(m.de)} → ${nomeDoCargo(m.para)}`;
    case 'REBAIXADO':
      return `Rebaixamento: ${nomeDoCargo(m.de)} → ${nomeDoCargo(m.para)}`;
    case 'NOME':
      return `Trocou de nome: ${m.de} → ${m.para}`;
  }
}
