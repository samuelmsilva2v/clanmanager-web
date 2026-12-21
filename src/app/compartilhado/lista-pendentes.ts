import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { data, linkDoWhatsapp } from '../core/formatos';
import { Pendente } from '../core/modelos';

/** Pessoas com ataques sobrando, na guerra ou na raide. */
@Component({
  selector: 'app-lista-pendentes',
  imports: [RouterLink],
  template: `
    <ul class="flex flex-col gap-2">
      @for (p of pendentes(); track p.pessoaId ?? p.contas[0].tag) {
        <li
          class="cartao flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between md:gap-6 md:px-6"
        >
          <div class="flex flex-wrap items-center gap-2 md:w-64">
            @if (p.pessoaId) {
              <a
                [routerLink]="['/membros', p.pessoaId]"
                class="inline-flex min-h-6 items-center font-semibold wrap-anywhere hover:underline"
                >{{ p.nome }}</a
              >
            } @else {
              <span class="font-semibold wrap-anywhere">{{ p.nome }}</span>
              <span class="text-xs text-on-surface-variant">sem dono</span>
            }
            @if (p.ausenteAte) {
              <span class="selo bg-surface-container-highest">
                <span class="icone text-base" aria-hidden="true">flight_takeoff</span>
                Ausente até {{ data(p.ausenteAte) }}
              </span>
            }
          </div>
          <ul class="flex flex-1 flex-wrap gap-2 text-sm">
            @for (conta of p.contas; track conta.tag) {
              <li class="rounded-lg bg-surface-container-highest px-2 py-1">
                {{ conta.nome }} (CV {{ conta.cv }}) ·
                <strong class="text-warning">{{ naConta()(conta) }}</strong>
              </li>
            }
          </ul>
          @if (cobrar() && !p.ausenteAte) {
            @if (p.whatsapp) {
              <a
                class="botao"
                [href]="link(mensagem()(p), p.whatsapp)"
                target="_blank"
                rel="noopener"
              >
                <span class="icone text-primary" aria-hidden="true">send</span>
                Chamar no privado
              </a>
            } @else {
              <span class="text-xs text-on-surface-variant">Sem WhatsApp cadastrado</span>
            }
          }
        </li>
      }
    </ul>
  `,
})
export class ListaPendentes {
  readonly pendentes = input.required<Pendente[]>();
  /** Mostra o botão do WhatsApp: só com o evento em andamento. */
  readonly cobrar = input.required<boolean>();
  readonly naConta = input.required<(conta: Pendente['contas'][number]) => string>();
  readonly mensagem = input.required<(pessoa: Pendente) => string>();

  protected readonly data = data;
  protected readonly link = linkDoWhatsapp;
}
