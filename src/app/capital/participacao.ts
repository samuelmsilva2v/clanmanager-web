import { Component, input } from '@angular/core';

import { numero } from '../core/formatos';
import { Raide } from '../core/modelos';

/** Ranking de uma raide por ouro saqueado. */
@Component({
  selector: 'app-participacao',
  template: `
    @if (participantes(); as lista) {
      <ol class="max-h-[32rem] divide-y divide-outline-variant overflow-y-auto">
        @for (p of lista; track $index) {
          <li class="flex items-center gap-4 px-4 py-3 md:px-6">
            <span class="w-8 shrink-0 font-mono text-sm text-on-surface-variant"
              >{{ $index + 1 }}º</span
            >
            <p class="min-w-0 flex-1 text-sm font-semibold wrap-anywhere">
              {{ p.conta }}
              @if (p.pessoa) {
                <span class="font-normal text-on-surface-variant">({{ p.pessoa }})</span>
              }
              @if (p.exMembro) {
                <span class="selo ml-1 bg-surface-container-highest">Ex-membro</span>
              }
            </p>
            <p class="shrink-0 text-right text-sm tabular-nums md:flex md:gap-6">
              <span
                class="block"
                [class]="p.ataques < p.limite ? 'text-warning' : 'text-on-surface-variant'"
                >{{ p.ataques }} de {{ p.limite }} ataques</span
              >
              <span class="block font-semibold text-primary md:w-28"
                >{{ numero(p.ouro) }}<span class="sr-only"> de ouro</span></span
              >
            </p>
          </li>
        }
      </ol>
    } @else {
      <p class="flex items-center gap-2 p-4 text-sm text-on-surface-variant md:px-6">
        <span class="icone" aria-hidden="true">info</span>
        Participantes não registrados: a API do jogo só detalha a raide mais recente.
      </p>
    }
  `,
})
export class Participacao {
  readonly participantes = input.required<Raide['participantes']>();
  protected readonly numero = numero;
}
