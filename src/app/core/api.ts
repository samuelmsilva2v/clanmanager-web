import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Coleta, Pessoa, PessoaForm, Regras } from './modelos';

/** Escritas na API; as leituras usam httpResource em cada tela. */
@Service()
export class Api {
  private readonly http = inject(HttpClient);

  coletar = () => firstValueFrom(this.http.post<Coleta>('/api/coleta', null));

  criarPessoa = (form: PessoaForm) => firstValueFrom(this.http.post<Pessoa>('/api/pessoas', form));

  editarPessoa = (id: string, form: PessoaForm) =>
    firstValueFrom(this.http.put<void>(`/api/pessoas/${id}`, form));

  apagarPessoa = (id: string) => firstValueFrom(this.http.delete<void>(`/api/pessoas/${id}`));

  vincularConta = (id: string, tag: string) =>
    firstValueFrom(this.http.post<void>(`/api/pessoas/${id}/contas`, { tag }));

  desvincularConta = (id: string, tag: string) =>
    firstValueFrom(this.http.delete<void>(`/api/pessoas/${id}/contas/${encodeURIComponent(tag)}`));

  tornarPrincipal = (id: string, tag: string) =>
    firstValueFrom(this.http.put<void>(`/api/pessoas/${id}/conta-principal`, { tag }));

  anotar = (id: string, texto: string) =>
    firstValueFrom(this.http.post<void>(`/api/pessoas/${id}/observacoes`, { texto }));

  salvarRegras = (regras: Regras) => firstValueFrom(this.http.put<Regras>('/api/regras', regras));

  sortear = (mes: string, motivo?: string) =>
    firstValueFrom(this.http.post<void>(`/api/sorteios/${mes}`, { motivo }));

  ajustarSorteio = (mes: string, pessoaId: string, incluir: boolean, motivo: string) =>
    firstValueFrom(
      this.http.put<void>(`/api/sorteios/${mes}/ajustes/${pessoaId}`, { incluir, motivo }),
    );

  desfazerAjuste = (mes: string, pessoaId: string) =>
    firstValueFrom(this.http.delete<void>(`/api/sorteios/${mes}/ajustes/${pessoaId}`));
}
