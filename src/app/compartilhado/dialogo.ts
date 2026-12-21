import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';

/** Janela modal nativa: abre ao ser criada; quem usa a remove com @if quando `fechar` dispara. */
@Component({
  selector: 'app-dialogo',
  template: `
    <dialog
      #janela
      aria-labelledby="dialogo-titulo"
      (close)="fechar.emit()"
      class="m-auto w-[calc(100%-32px)] max-w-lg rounded-2xl border border-outline-variant bg-surface-container text-on-surface backdrop:bg-black/75"
    >
      <header
        class="flex items-start justify-between gap-4 border-b border-outline-variant p-4 md:p-6"
      >
        <div>
          <h2 id="dialogo-titulo" class="font-sans text-lg font-semibold">{{ titulo() }}</h2>
          @if (subtitulo()) {
            <p class="mt-1 text-sm text-primary">{{ subtitulo() }}</p>
          }
        </div>
        <button
          type="button"
          class="botao min-w-12 px-0"
          aria-label="Fechar janela"
          (click)="janela.close()"
        >
          <span class="icone" aria-hidden="true">close</span>
        </button>
      </header>
      <ng-content />
    </dialog>
  `,
})
export class Dialogo {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string>();
  readonly fechar = output();
  private readonly janela = viewChild.required<ElementRef<HTMLDialogElement>>('janela');

  constructor() {
    afterNextRender(() => this.janela().nativeElement.showModal());
  }
}
