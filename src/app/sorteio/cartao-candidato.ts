import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Candidato, Requisito } from '../core/modelos';

const VISUAL: Record<Requisito['estado'], { icone: string; cor: string; texto: string }> = {
  CUMPRIDO: { icone: 'check_circle', cor: 'text-success', texto: 'cumprido' },
  NAO_CUMPRIDO: { icone: 'cancel', cor: 'text-error', texto: 'não cumprido' },
  SEM_DADOS: { icone: 'help', cor: 'text-warning', texto: 'sem dados' },
  IGNORADO: { icone: 'remove', cor: 'text-on-surface-variant', texto: 'não conta' },
};

/** Uma pessoa no sorteio: requisitos, decisão do líder e as ações possíveis. */
@Component({
  selector: 'app-cartao-candidato',
  imports: [RouterLink],
  template: `
    @let c = candidato();
    <article class="cartao flex flex-col gap-4 p-4 md:px-6">
      <div class="flex flex-wrap items-center gap-2">
        <h3 class="font-semibold wrap-anywhere">
          <a
            [routerLink]="['/membros', c.pessoaId]"
            class="inline-flex min-h-6 items-center hover:underline"
            >{{ c.nome }}</a
          >
        </h3>
        @if (c.impedimento) {
          <span class="selo bg-surface-container-highest">{{ c.impedimento }}</span>
        } @else if (c.ajuste) {
          <span class="selo bg-surface-container-highest text-primary">
            {{ c.ajuste.incluir ? 'Incluído por você' : 'Excluído por você' }}:
            {{ c.ajuste.motivo }}
          </span>
        }
        @if (!c.impedimento) {
          <div class="flex w-full gap-2 md:ml-auto md:w-auto">
            @if (c.ajuste) {
              <button type="button" class="botao flex-1 px-3" (click)="desfazer.emit()">
                Desfazer decisão
              </button>
            } @else {
              @if (!c.participa) {
                <button
                  type="button"
                  class="botao flex-1 px-3 text-primary"
                  (click)="ajustar.emit(true)"
                >
                  <span class="icone" aria-hidden="true">person_add</span>
                  Incluir
                </button>
              }
              @if (c.grupo !== 'NAO_APTO') {
                <button
                  type="button"
                  class="botao flex-1 px-3 text-error"
                  (click)="ajustar.emit(false)"
                >
                  <span class="icone" aria-hidden="true">person_remove</span>
                  Excluir
                </button>
              }
            }
          </div>
        }
      </div>
      <dl class="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-5">
        @for (r of requisitos(); track r.nome) {
          <div class="flex gap-2">
            <span class="icone {{ r.cor }}" aria-hidden="true">{{ r.icone }}</span>
            <div>
              <dt class="font-semibold">
                {{ r.nome }}<span class="sr-only">: {{ r.texto }}</span>
              </dt>
              <dd class="text-xs text-on-surface-variant">{{ r.detalhe }}</dd>
            </div>
          </div>
        }
      </dl>
    </article>
  `,
})
export class CartaoCandidato {
  readonly candidato = input.required<Candidato>();
  /** true = incluir, false = excluir. */
  readonly ajustar = output<boolean>();
  readonly desfazer = output();

  protected readonly requisitos = computed(() => {
    const r = this.candidato().requisitos;
    return [
      { nome: 'Guerra', ...r.guerra },
      { nome: 'Raide', ...r.raide },
      { nome: 'Jogos', ...r.jogos },
      { nome: 'Doações', ...r.doacoes },
      { nome: 'Tempo de clã', ...r.tempoDeCla },
    ].map((item) => ({ ...item, ...VISUAL[item.estado] }));
  });
}
