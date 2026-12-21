import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, untracked } from '@angular/core';

import { Agenda } from '../compartilhado/agenda';
import { Cabecalho } from '../compartilhado/cabecalho';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { PainelGuerra } from '../compartilhado/painel-guerra';
import { ColetaStore } from '../core/coleta-store';
import { GuerraAtual } from '../core/modelos';

@Component({
  selector: 'app-guerra',
  imports: [Agenda, Cabecalho, ErroAoCarregar, PainelGuerra],
  templateUrl: './guerra.html',
})
export class Guerra {
  private readonly coleta = inject(ColetaStore);
  /** Nulo (204) enquanto o clã não tiver nenhuma guerra. */
  protected readonly guerra = httpResource<GuerraAtual | null>(() => '/api/guerra');
  protected readonly dados = computed(() =>
    this.guerra.hasValue() ? this.guerra.value() : undefined,
  );

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.guerra.reload());
    });
  }
}
