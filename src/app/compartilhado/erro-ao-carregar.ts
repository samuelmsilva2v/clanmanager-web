import { Component, computed, input, output } from '@angular/core';

import { mensagemDeErro } from '../core/formatos';

@Component({
  selector: 'app-erro-ao-carregar',
  template: `
    <div class="cartao flex flex-col items-center gap-4 p-8 text-center" role="alert">
      <span class="icone text-3xl text-error" aria-hidden="true">cloud_off</span>
      <p class="text-sm text-on-surface-variant">{{ mensagem() }}</p>
      <button type="button" class="botao" (click)="tentar.emit()">Tentar de novo</button>
    </div>
  `,
})
export class ErroAoCarregar {
  readonly erro = input.required<unknown>();
  readonly tentar = output();
  protected readonly mensagem = computed(() => mensagemDeErro(this.erro()));
}
