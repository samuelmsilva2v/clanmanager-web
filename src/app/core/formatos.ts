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

/** Só dígitos com o código do país → "+55 11 98412-3390". */
export function whatsapp(digitos: string): string {
  const br = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digitos);
  return br ? `+55 ${br[1]} ${br[2]}-${br[3]}` : `+${digitos}`;
}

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
