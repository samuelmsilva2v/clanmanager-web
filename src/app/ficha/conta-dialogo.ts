import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Dialogo } from '../compartilhado/dialogo';
import { Api } from '../core/api';
import { mensagemDeErro } from '../core/formatos';
import { Membros } from '../core/modelos';

/** Vincula à pessoa uma conta sem dono do clã ou, pela tag, uma de fora. */
@Component({
  selector: 'app-conta-dialogo',
  imports: [Dialogo, FormsModule],
  template: `
    <app-dialogo titulo="Vincular conta" (fechar)="fechar.emit()">
      <form (ngSubmit)="salvar()">
        <div class="flex flex-col gap-4 p-4 md:p-6">
          <label class="rotulo">
            Conta
            <select class="campo" name="conta" [(ngModel)]="escolhida">
              <option value="">Informar pela tag</option>
              @for (c of semDono(); track c.tag) {
                <option [value]="c.tag">{{ c.nome }} ({{ c.tag }})</option>
              }
            </select>
          </label>
          @if (!escolhida()) {
            <label class="rotulo">
              Tag da conta *
              <input
                class="campo font-mono"
                name="tag"
                autocomplete="off"
                placeholder="#2ABC0DEF"
                [(ngModel)]="digitada"
              />
              <span class="font-normal text-on-surface-variant">
                Fica no perfil do jogador. Serve também para contas de outro clã.
              </span>
            </label>
          }
          @if (erro()) {
            <p class="text-sm text-error" role="alert">{{ erro() }}</p>
          }
        </div>
        <footer
          class="flex flex-col-reverse gap-2 border-t border-outline-variant bg-surface-container-low p-4 md:flex-row md:justify-end md:px-6"
        >
          <button type="button" class="botao" (click)="fechar.emit()">Cancelar</button>
          <button class="botao botao-primario" [disabled]="salvando() || !tag()">
            Vincular conta
          </button>
        </footer>
      </form>
    </app-dialogo>
  `,
})
export class ContaDialogo {
  readonly pessoaId = input.required<string>();
  readonly salvo = output();
  readonly fechar = output();

  private readonly api = inject(Api);
  private readonly membros = httpResource<Membros>(() => '/api/pessoas');
  protected readonly semDono = computed(() =>
    this.membros.hasValue() ? this.membros.value().semDono : [],
  );
  protected readonly escolhida = signal('');
  protected readonly digitada = signal('');
  protected readonly tag = computed(() => this.escolhida() || this.digitada().trim());
  protected readonly erro = signal('');
  protected readonly salvando = signal(false);

  protected async salvar() {
    this.salvando.set(true);
    this.erro.set('');
    try {
      await this.api.vincularConta(this.pessoaId(), this.tag());
      this.salvo.emit();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
      this.salvando.set(false);
    }
  }
}
