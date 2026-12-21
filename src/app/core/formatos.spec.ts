import { data, haQuantoTempo, mes, semAcento, whatsapp } from './formatos';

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

  it('ignora acento e maiúscula na busca', () => {
    expect(semAcento('João ÇÃ')).toBe('joao ca');
  });
});
