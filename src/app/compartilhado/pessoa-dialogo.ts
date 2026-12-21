import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Api } from '../core/api';
import { data, mensagemDeErro, whatsapp } from '../core/formatos';
import { AceitaDeVolta, Pessoa } from '../core/modelos';
import { Dialogo } from './dialogo';

/** Cria (sem `pessoa`) ou edita. "Ex-membro" não é uma opção: vem de não ter conta no clã. */
@Component({
  selector: 'app-pessoa-dialogo',
  imports: [Dialogo, FormsModule],
  template: `
    <app-dialogo [titulo]="pessoa() ? 'Editar pessoa' : 'Nova pessoa'" (fechar)="fechar.emit()">
      <form #form="ngForm" (ngSubmit)="form.valid && salvar()">
        <div class="flex flex-col gap-4 p-4 md:p-6">
          <label class="rotulo">
            Nome *
            <input
              class="campo"
              name="nome"
              required
              pattern=".*\\S.*"
              maxlength="100"
              autocomplete="off"
              placeholder="Nome ou apelido"
              [(ngModel)]="nome"
            />
          </label>
          <label class="rotulo">
            WhatsApp
            <input
              class="campo"
              name="whatsapp"
              type="tel"
              maxlength="30"
              autocomplete="off"
              placeholder="11 99999-9999"
              [(ngModel)]="telefone"
            />
          </label>
          @if (pessoa(); as p) {
            @if (p.situacao === 'EX_MEMBRO') {
              <p class="text-sm text-on-surface-variant">
                Nenhuma conta desta pessoa está no clã{{
                  p.saiuEm ? ' desde ' + formatarData(p.saiuEm) : ''
                }}.
              </p>
              <label class="rotulo">
                Motivo da saída
                <input
                  class="campo"
                  name="motivo"
                  maxlength="300"
                  placeholder="Ex.: parou de jogar"
                  [(ngModel)]="motivo"
                />
              </label>
              <label class="rotulo">
                Aceitaria de volta?
                <select class="campo" name="aceita" [(ngModel)]="aceita">
                  <option [ngValue]="null">Não informado</option>
                  <option value="SIM">Sim</option>
                  <option value="NAO">Não</option>
                  <option value="AVALIAR">Avaliar na hora</option>
                </select>
              </label>
            } @else {
              <label class="rotulo">
                Situação
                <select class="campo" name="ausente" [(ngModel)]="ausente">
                  <option [ngValue]="false">Ativo</option>
                  <option [ngValue]="true">Ausente</option>
                </select>
              </label>
              @if (ausente()) {
                <label class="rotulo">
                  Ausente até *
                  <input
                    class="campo"
                    name="ausenteAte"
                    type="date"
                    required
                    [(ngModel)]="ausenteAte"
                  />
                </label>
              }
            }
          }
          @if (erro()) {
            <p class="text-sm text-error" role="alert">{{ erro() }}</p>
          }
        </div>
        <footer
          class="flex flex-col-reverse gap-2 border-t border-outline-variant bg-surface-container-low p-4 md:flex-row md:justify-end md:px-6"
        >
          <button type="button" class="botao" (click)="fechar.emit()">Cancelar</button>
          <button class="botao botao-primario" [disabled]="form.invalid || salvando()">
            {{ pessoa() ? 'Salvar alterações' : 'Salvar pessoa' }}
          </button>
        </footer>
      </form>
    </app-dialogo>
  `,
})
export class PessoaDialogo implements OnInit {
  readonly pessoa = input<Pessoa>();
  /** Id da pessoa criada ou editada. */
  readonly salvo = output<string>();
  readonly fechar = output();

  private readonly api = inject(Api);
  protected readonly formatarData = data;
  protected readonly nome = signal('');
  protected readonly telefone = signal('');
  protected readonly ausente = signal(false);
  protected readonly ausenteAte = signal('');
  protected readonly motivo = signal('');
  protected readonly aceita = signal<AceitaDeVolta | null>(null);
  protected readonly erro = signal('');
  protected readonly salvando = signal(false);

  ngOnInit() {
    const p = this.pessoa();
    if (!p) return;
    this.nome.set(p.nome);
    this.telefone.set(p.whatsapp ? whatsapp(p.whatsapp) : '');
    this.ausente.set(!!p.ausenteAte);
    this.ausenteAte.set(p.ausenteAte ?? '');
    this.motivo.set(p.saidaMotivo ?? '');
    this.aceita.set(p.aceitaDeVolta);
  }

  protected async salvar() {
    this.salvando.set(true);
    this.erro.set('');
    const form = {
      nome: this.nome(),
      whatsapp: this.telefone() || null,
      ausenteAte: this.ausente() ? this.ausenteAte() : null,
      saidaMotivo: this.motivo() || null,
      aceitaDeVolta: this.aceita(),
    };
    try {
      const id = this.pessoa()?.id;
      if (id) await this.api.editarPessoa(id, form);
      this.salvo.emit(id ?? (await this.api.criarPessoa(form)).id);
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
      this.salvando.set(false);
    }
  }
}
