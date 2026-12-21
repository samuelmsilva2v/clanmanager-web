import { proximasDatas } from './agenda';

describe('próximas datas', () => {
  const em = (iso: string) =>
    Object.fromEntries(
      proximasDatas(Date.parse(iso)).map((e) => [e.nome, new Date(e.quando).toISOString()]),
    );

  it('acha a próxima ocorrência de cada evento', () => {
    // Segunda-feira, depois do fim da raide.
    const datas = em('2026-12-21T17:00:00Z');
    expect(datas['Jogos do Clã começam']).toBe('2026-12-22T08:00:00.000Z');
    expect(datas['Jogos do Clã terminam']).toBe('2026-12-28T08:00:00.000Z');
    expect(datas['Inscrição na Liga (aproximado)']).toBe('2027-01-01T08:00:00.000Z');
    expect(datas['Raide começa']).toBe('2026-12-25T07:00:00.000Z');
    expect(datas['Raide termina']).toBe('2026-12-28T07:00:00.000Z');
  });

  it('no dia do evento, só passa para o próximo depois da hora', () => {
    expect(em('2026-12-21T06:59:00Z')['Raide termina']).toBe('2026-12-21T07:00:00.000Z');
    expect(em('2026-12-22T08:00:00Z')['Jogos do Clã começam']).toBe('2027-01-22T08:00:00.000Z');
  });

  it('vem em ordem', () => {
    const quando = proximasDatas(Date.parse('2026-12-21T17:00:00Z')).map((e) => e.quando);
    expect(quando).toEqual([...quando].sort((a, b) => a - b));
  });
});
