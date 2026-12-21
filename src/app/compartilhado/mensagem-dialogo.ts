import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { linkDoWhatsapp } from '../core/formatos';
import { Dialogo } from './dialogo';

/** Prévia editável de uma mensagem para o grupo do clã. */
@Component({
  selector: 'app-mensagem-dialogo',
  imports: [Dialogo, FormsModule],
  template: `
    <app-dialogo titulo="Mensagem para o grupo" (fechar)="fechar.emit()">
      <div class="flex flex-col gap-2 p-4 md:p-6">
        <label class="rotulo">
          Revise ou edite antes de enviar
          <textarea
            class="campo py-3 font-normal"
            rows="12"
            [ngModel]="editado()"
            (ngModelChange)="editado.set($event)"
          ></textarea>
        </label>
        <p class="text-xs text-on-surface-variant">
          No WhatsApp, escolha o grupo do clã. Para notificar alguém, digite @ e selecione a pessoa.
        </p>
        <p class="text-sm text-error" role="status">{{ aviso() }}</p>
      </div>
      <footer
        class="flex flex-col-reverse gap-2 border-t border-outline-variant bg-surface-container-low p-4 md:flex-row md:justify-end md:px-6"
      >
        <button type="button" class="botao" (click)="copiar()">
          <span class="icone" aria-hidden="true">content_copy</span>
          {{ copiado() ? 'Copiado!' : 'Copiar' }}
        </button>
        <a class="botao botao-primario" [href]="link()" target="_blank" rel="noopener">
          <span class="icone" aria-hidden="true">open_in_new</span>
          Abrir no WhatsApp
        </a>
      </footer>
    </app-dialogo>
  `,
})
export class MensagemDialogo {
  /** Texto inicial: não muda com a janela aberta, para não apagar uma edição. */
  readonly texto = input.required<string>();
  readonly fechar = output();

  protected readonly editado = linkedSignal(() => this.texto());
  protected readonly link = computed(() => linkDoWhatsapp(this.editado()));
  protected readonly copiado = signal(false);
  protected readonly aviso = signal('');

  protected async copiar() {
    try {
      await navigator.clipboard.writeText(this.editado());
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 2000);
    } catch {
      this.aviso.set('O navegador não deixou copiar. Selecione o texto e copie com Ctrl+C.');
    }
  }
}
