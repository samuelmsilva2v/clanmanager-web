import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Dialogo } from '../compartilhado/dialogo';
import { Api } from '../core/api';
import { mensagemDeErro } from '../core/formatos';
import { Conta, Pessoa } from '../core/modelos';

/** Dá um dono a uma conta: uma pessoa já cadastrada ou uma nova. */
@Component({
  selector: 'app-vincular-dialogo',
  imports: [Dialogo, FormsModule],
  template: `
    <app-dialogo
      titulo="Vincular a uma pessoa"
      [subtitulo]="conta().nome + ' (' + conta().tag + ')'"
      (fechar)="fechar.emit()"
    >
      <form (ngSubmit)="salvar()">
        <div class="flex flex-col gap-4 p-4 md:p-6">
          <label class="rotulo">
            Pessoa
            <select class="campo" name="pessoa" [(ngModel)]="pessoaId">
              <option value="">Criar nova pessoa</option>
              @for (p of pessoas(); track p.id) {
                <option [value]="p.id">{{ p.nome }}</option>
              }
            </select>
          </label>
          @if (!pessoaId()) {
            <label class="rotulo">
              Nome da nova pessoa *
              <input
                class="campo"
                name="nome"
                maxlength="100"
                autocomplete="off"
                [placeholder]="'Ex.: ' + conta().nome"
                [(ngModel)]="nome"
              />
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
          <button
            class="botao botao-primario"
            [disabled]="salvando() || (!pessoaId() && !nome().trim())"
          >
            Vincular conta
          </button>
        </footer>
      </form>
    </app-dialogo>
  `,
})
export class VincularDialogo {
  readonly conta = input.required<Conta>();
  readonly pessoas = input.required<Pessoa[]>();
  readonly salvo = output();
  readonly fechar = output();

  private readonly api = inject(Api);
  protected readonly pessoaId = signal('');
  protected readonly nome = signal('');
  protected readonly erro = signal('');
  protected readonly salvando = signal(false);
  /** Se criar a pessoa der certo e o vínculo falhar, tentar de novo não cria outra. */
  private criada = '';

  protected async salvar() {
    this.salvando.set(true);
    this.erro.set('');
    try {
      let id = this.pessoaId() || this.criada;
      if (!id) {
        const nova = await this.api.criarPessoa({
          nome: this.nome(),
          whatsapp: null,
          ausenteAte: null,
          saidaMotivo: null,
          aceitaDeVolta: null,
        });
        id = this.criada = nova.id;
      }
      await this.api.vincularConta(id, this.conta().tag);
      this.salvo.emit();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
      this.salvando.set(false);
    }
  }
}
