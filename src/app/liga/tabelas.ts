import { Component, input } from '@angular/core';

import { plural } from '../core/formatos';
import { Liga } from '../core/modelos';

@Component({
  selector: 'app-classificacao',
  template: `
    <ol class="cartao divide-y divide-outline-variant">
      @for (c of clas(); track $index) {
        <li
          class="flex items-center gap-4 px-4 py-3 text-sm md:px-6"
          [class.bg-surface-container-high]="c.nosso"
        >
          <span class="w-6 shrink-0 font-mono text-on-surface-variant">{{ $index + 1 }}º</span>
          <span class="min-w-0 flex-1 font-semibold wrap-anywhere" [class.text-primary]="c.nosso">
            {{ c.nome }}
            @if (c.nosso) {
              <span class="text-xs font-normal text-on-surface-variant">(nosso clã)</span>
            }
          </span>
          <span class="shrink-0 text-right tabular-nums md:flex md:gap-6">
            <span class="block font-semibold">{{ plural(c.estrelas, 'estrela', 'estrelas') }}</span>
            <span class="block text-on-surface-variant"
              >{{ c.destruicao.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) }}% em
              média</span
            >
          </span>
        </li>
      }
    </ol>
  `,
})
export class Classificacao {
  readonly clas = input.required<Liga['classificacao']>();
  protected readonly plural = plural;
}

/** Quem jogou menos da metade dos dias aparece marcado, para o rodízio e as medalhas bônus. */
@Component({
  selector: 'app-resumo-liga',
  template: `
    <ul class="cartao divide-y divide-outline-variant">
      @for (i of liga().resumo; track $index) {
        <li
          class="flex flex-col gap-1 px-4 py-3 text-sm md:flex-row md:items-center md:gap-6 md:px-6"
        >
          <p class="min-w-0 font-semibold wrap-anywhere md:flex-1">
            {{ i.nome }}
            <span class="font-normal text-on-surface-variant"
              >(CV {{ i.cv }}{{ i.pessoa ? ', ' + i.pessoa : '' }})</span
            >
            @if (liga().dia > 1 && i.dias * 2 < liga().dia) {
              <span class="selo ml-1 bg-surface-container-highest text-primary">Jogou pouco</span>
            }
          </p>
          <p class="text-on-surface-variant tabular-nums md:w-64">
            {{ plural(i.dias, 'dia', 'dias') }} · {{ plural(i.ataques, 'ataque', 'ataques') }}
            @if (i.perdidos) {
              ·
              <strong class="text-warning">{{ plural(i.perdidos, 'perdido', 'perdidos') }}</strong>
            }
          </p>
          <p class="font-semibold tabular-nums md:w-48 md:text-right">
            {{ plural(i.estrelas, 'estrela', 'estrelas') }} · {{ i.destruicaoMedia }}% em média
          </p>
        </li>
      }
    </ul>
  `,
})
export class ResumoLiga {
  readonly liga = input.required<Liga>();
  protected readonly plural = plural;
}
