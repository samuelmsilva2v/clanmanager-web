import { httpResource } from '@angular/common/http';
import { DestroyRef, Service, computed, inject, signal } from '@angular/core';

import { Api } from './api';
import { mensagemDeErro } from './formatos';
import { SituacaoDaColeta } from './modelos';

@Service()
export class ColetaStore {
  private readonly api = inject(Api);
  private readonly situacao = httpResource<SituacaoDaColeta>(() => '/api/coleta');

  readonly agora = signal(Date.now());
  readonly atualizando = signal(false);
  private readonly falha = signal<string | null>(null);

  private readonly dados = computed(() =>
    this.situacao.hasValue() ? this.situacao.value() : undefined,
  );
  readonly ultimaComSucesso = computed(() => this.dados()?.ultimaComSucesso);
  /** Muda a cada coleta: as telas recarregam quando isso muda. */
  readonly versao = computed(() => this.dados()?.ultima?.fim);
  readonly lacunas = computed(() => this.dados()?.lacunas ?? []);
  readonly problemas = computed(() => {
    const falha = this.falha();
    return falha ? [falha] : (this.dados()?.ultima?.erros ?? []);
  });

  constructor() {
    // A API coleta sozinha; aqui só se confere, de minuto em minuto, se chegou algo novo.
    const relogio = setInterval(() => {
      this.agora.set(Date.now());
      this.situacao.reload();
    }, 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(relogio));
  }

  async atualizar() {
    this.atualizando.set(true);
    this.falha.set(null);
    try {
      await this.api.coletar();
    } catch (e) {
      this.falha.set(mensagemDeErro(e));
    } finally {
      this.agora.set(Date.now());
      this.situacao.reload();
      this.atualizando.set(false);
    }
  }
}
