import { HttpErrorResponse } from '@angular/common/http';

const CARGOS: Record<string, string> = {
  leader: 'Líder',
  coLeader: 'Colíder',
  admin: 'Ancião',
  member: 'Membro',
};

export const nomeDoCargo = (cargo: string | null) => (cargo ? (CARGOS[cargo] ?? cargo) : '—');

export const numero = (n: number) => n.toLocaleString('pt-BR');

/** "2027-01-10" ou um instante ISO → "10/01/2027". A data sem hora não passa por fuso. */
export function data(iso: string): string {
  return iso.length === 10
    ? iso.split('-').reverse().join('/')
    : new Date(iso).toLocaleDateString('pt-BR');
}

/** "2026-12" → "dezembro de 2026" */
export function mes(anoMes: string): string {
  const [ano, m] = anoMes.split('-').map(Number);
  return new Date(ano, m - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

export function haQuantoTempo(iso: string, agora: number): string {
  const minutos = Math.floor((agora - Date.parse(iso)) / 60_000);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;
  if (minutos < 24 * 60) return `há ${Math.floor(minutos / 60)} h`;
  return `em ${data(iso)}`;
}

export const plural = (n: number, um: string, varios: string) =>
  `${numero(n)} ${n === 1 ? um : varios}`;

/** Quanto falta: "1d 3h", "5h 42min", "8min". */
export function falta(iso: string, agora: number): string {
  const minutos = Math.max(0, Math.ceil((Date.parse(iso) - agora) / 60_000));
  const horas = Math.floor(minutos / 60);
  if (horas >= 24) return `${Math.floor(horas / 24)}d ${horas % 24}h`;
  return horas ? `${horas}h ${minutos % 60}min` : `${minutos}min`;
}

/** "22/12 às 05:06" */
export const diaEHora = (iso: string) => {
  const d = new Date(iso);
  const dia = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  return `${dia} às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
};

/** Só dígitos com o código do país → "+55 11 98412-3390". */
export function whatsapp(digitos: string): string {
  const br = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digitos);
  return br ? `+55 ${br[1]} ${br[2]}-${br[3]}` : `+${digitos}`;
}

/** Sem número, o WhatsApp pergunta para qual conversa ou grupo enviar. */
export const linkDoWhatsapp = (texto: string, numero = '') =>
  `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

/** Para busca: sem acento e em minúsculas. */
export const semAcento = (texto: string) =>
  texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof HttpErrorResponse) {
    if (erro.error?.detail) return erro.error.detail;
    if ([0, 502, 503, 504].includes(erro.status)) {
      return 'O servidor do app não respondeu. Ele pode estar iniciando; tente de novo em alguns segundos.';
    }
  }
  return 'Algo deu errado. Tente de novo.';
}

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
