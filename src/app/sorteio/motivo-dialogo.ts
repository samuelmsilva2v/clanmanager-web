import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Dialogo } from '../compartilhado/dialogo';
import { mensagemDeErro } from '../core/formatos';

/** Pede o motivo de uma decisão e a executa; só fecha se der certo. */
@Component({
  selector: 'app-motivo-dialogo',
  imports: [Dialogo, FormsModule],
  template: `
    <app-dialogo [titulo]="titulo()" (fechar)="fechar.emit()">
      <form (ngSubmit)="confirmar()">
        <div class="flex flex-col gap-4 p-4 md:p-6">
          <p class="text-sm text-on-surface-variant">{{ descricao() }}</p>
          <label class="rotulo">
            Motivo *
            <input
              class="campo"
              name="motivo"
              maxlength="300"
              autocomplete="off"
              [(ngModel)]="motivo"
            />
          </label>
          @if (erro()) {
            <p class="text-sm text-error" role="alert">{{ erro() }}</p>
          }
        </div>
        <footer
          class="flex flex-col-reverse gap-2 border-t border-outline-variant bg-surface-container-low p-4 md:flex-row md:justify-end md:px-6"
        >
          <button type="button" class="botao" (click)="fechar.emit()">Cancelar</button>
          <button class="botao botao-primario" [disabled]="ocupado() || !motivo().trim()">
            Confirmar
          </button>
        </footer>
      </form>
    </app-dialogo>
  `,
})
export class MotivoDialogo {
  readonly titulo = input.required<string>();
  readonly descricao = input.required<string>();
  readonly acao = input.required<(motivo: string) => Promise<unknown>>();
  readonly fechar = output();

  protected readonly motivo = signal('');
  protected readonly erro = signal('');
  protected readonly ocupado = signal(false);

  protected async confirmar() {
    this.ocupado.set(true);
    this.erro.set('');
    try {
      await this.acao()(this.motivo());
      this.fechar.emit();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
      this.ocupado.set(false);
    }
  }
}
