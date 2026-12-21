const DIA = 86_400_000;

export interface Evento {
  nome: string;
  quando: number;
}

const doMes = (agora: number, soma: number, dia: number) => {
  const d = new Date(agora);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + soma, dia, 8);
};

/** Os próximos eventos de data fixa do jogo, do mais próximo para o mais distante. */
export function proximasDatas(agora: number): Evento[] {
  const proximo = (nome: string, dia: number): Evento => {
    const neste = doMes(agora, 0, dia);
    return { nome, quando: neste > agora ? neste : doMes(agora, 1, dia) };
  };
  // Raide: de sexta a segunda, às 7h UTC.
  const semanal = (nome: string, diaDaSemana: number): Evento => {
    const d = new Date(agora);
    const hoje = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 7);
    const quando = hoje + ((diaDaSemana - d.getUTCDay() + 7) % 7) * DIA;
    return { nome, quando: quando > agora ? quando : quando + 7 * DIA };
  };
  // O último dia do mês no fuso de quem usa, como na API.
  const d = new Date(agora);
  const ultimoDia = (soma: number) =>
    new Date(d.getFullYear(), d.getMonth() + 1 + soma, 0).getTime();
  const sorteio = ultimoDia(0) > agora ? ultimoDia(0) : ultimoDia(1);
  return [
    proximo('Jogos do Clã começam', 22),
    proximo('Jogos do Clã terminam', 28),
    proximo('Inscrição na Liga (aproximado)', 1),
    semanal('Raide começa', 5),
    semanal('Raide termina', 1),
    { nome: 'Sorteio do Passe liberado', quando: sorteio },
  ].sort((a, b) => a.quando - b.quando);
}
