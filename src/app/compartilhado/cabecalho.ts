import { Component, computed, inject } from '@angular/core';

import { ColetaStore } from '../core/coleta-store';
import { haQuantoTempo } from '../core/formatos';

/** Topo de toda tela: o título vem de quem usa; a situação da coleta é sempre igual. */
@Component({
  selector: 'app-cabecalho',
  template: `
    <header
      class="flex flex-col gap-3 border-b border-outline-variant bg-surface-container-low p-4 md:flex-row md:items-center md:justify-between md:px-8"
    >
      <div class="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2"><ng-content /></div>
      <div class="flex items-center justify-between gap-4">
        <span class="text-sm text-on-surface-variant tabular-nums">{{ atualizado() }}</span>
        <button
          type="button"
          class="botao"
          [disabled]="coleta.atualizando()"
          (click)="coleta.atualizar()"
        >
          <span
            class="icone text-primary"
            [class.animate-spin]="coleta.atualizando()"
            aria-hidden="true"
            >refresh</span
          >
          {{ coleta.atualizando() ? 'Atualizando…' : 'Atualizar agora' }}
        </button>
      </div>
    </header>
    <div role="status">
      @if (coleta.problemas().length) {
        <div class="flex gap-2 bg-warning-container p-4 text-sm text-on-warning-container md:px-8">
          <span class="icone" aria-hidden="true">warning</span>
          <div>
            <p class="font-semibold">A última atualização teve problemas</p>
            @for (problema of coleta.problemas(); track problema) {
              <p>{{ problema }}</p>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class Cabecalho {
  protected readonly coleta = inject(ColetaStore);
  protected readonly atualizado = computed(() => {
    const quando = this.coleta.ultimaComSucesso();
    return quando ? `Atualizado ${haQuantoTempo(quando, this.coleta.agora())}` : 'Ainda sem dados';
  });
}
