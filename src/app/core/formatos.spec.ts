import { data, falta, haQuantoTempo, mes, nomeDaLiga, semAcento, whatsapp } from './formatos';

describe('formatos', () => {
  it('formata datas sem deslocar o dia', () => {
    expect(data('2027-01-10')).toBe('10/01/2027');
    expect(mes('2026-12')).toBe('dezembro de 2026');
  });

  it('formata o WhatsApp do Brasil e de fora', () => {
    expect(whatsapp('5511984123390')).toBe('+55 11 98412-3390');
    expect(whatsapp('551132123390')).toBe('+55 11 3212-3390');
    expect(whatsapp('351912345678')).toBe('+351912345678');
  });

  it('mostra há quanto tempo foi a coleta', () => {
    const agora = Date.parse('2026-12-21T12:00:00Z');
    expect(haQuantoTempo('2026-12-21T11:59:40Z', agora)).toBe('agora');
    expect(haQuantoTempo('2026-12-21T11:56:00Z', agora)).toBe('há 4 min');
    expect(haQuantoTempo('2026-12-21T09:30:00Z', agora)).toBe('há 2 h');
  });

  it('mostra quanto falta', () => {
    const agora = Date.parse('2026-12-21T12:00:00Z');
    expect(falta('2026-12-22T15:10:00Z', agora)).toBe('1d 3h');
    expect(falta('2026-12-21T17:42:00Z', agora)).toBe('5h 42min');
    expect(falta('2026-12-21T12:07:30Z', agora)).toBe('8min');
    expect(falta('2026-12-21T11:00:00Z', agora)).toBe('0min');
  });

  it('traduz a liga', () => {
    expect(nomeDaLiga('Titan League III')).toBe('Liga Titã III');
    expect(nomeDaLiga('Legend League')).toBe('Liga Lendária');
    expect(nomeDaLiga('Unranked')).toBe('Sem liga');
    expect(nomeDaLiga('Nova League I')).toBe('Nova League I');
  });

  it('ignora acento e maiúscula na busca', () => {
    expect(semAcento('João ÇÃ')).toBe('joao ca');
  });
});
