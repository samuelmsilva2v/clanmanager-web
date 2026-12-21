import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { numero } from '../core/formatos';
import { PontosDaConta } from '../core/modelos';

/** Pontos de cada conta numa edição, de quem tem menos para quem tem mais. */
@Component({
  selector: 'app-tabela-jogos',
  imports: [RouterLink],
  template: `
    <ul class="divide-y divide-outline-variant">
      @for (c of contas(); track c.tag) {
        <li
          class="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:gap-6 md:px-6"
          [class.bg-error-container/15]="!c.secundaria && c.pontos < minimo()"
        >
          <div class="min-w-0 md:w-72">
            <p class="text-sm font-semibold wrap-anywhere">
              {{ c.nome }}
              <span class="font-normal text-on-surface-variant">(CV {{ c.cv }})</span>
            </p>
            <p class="flex flex-wrap items-center gap-x-2 text-xs text-on-surface-variant">
              @if (c.pessoaId) {
                <a
                  [routerLink]="['/membros', c.pessoaId]"
                  class="inline-flex min-h-6 items-center hover:underline"
                  >{{ c.pessoa }}</a
                >
              } @else {
                sem dono
              }
              @if (c.secundaria) {
                <span>· conta secundária</span>
              }
              @if (c.exMembro) {
                <span>· ex-membro</span>
              }
              @if (c.parcial) {
                <span class="text-warning">· entrou com os Jogos em andamento</span>
              }
            </p>
          </div>
          <div
            class="h-2.5 overflow-hidden rounded-full bg-surface-container-highest md:flex-1"
            aria-hidden="true"
          >
            <div
              class="h-full rounded-full"
              [class]="c.pontos >= minimo() ? 'bg-success' : 'bg-warning'"
              [style.width.%]="(100 * c.pontos) / minimo()"
            ></div>
          </div>
          <p class="text-sm tabular-nums md:w-56 md:text-right">
            <span class="font-semibold">{{ numero(c.pontos) }} pontos</span>
            @if (c.pontos >= minimo()) {
              <span class="text-success"> · cumpriu</span>
            } @else {
              <span class="text-warning"> · faltam {{ numero(minimo() - c.pontos) }}</span>
            }
          </p>
        </li>
      } @empty {
        <li class="p-6 text-sm text-on-surface-variant">Nenhuma conta nesta edição.</li>
      }
    </ul>
  `,
})
export class TabelaJogos {
  readonly contas = input.required<PontosDaConta[]>();
  readonly minimo = input.required<number>();
  protected readonly numero = numero;
}
