import { httpResource } from '@angular/common/http';
import { Component, inject, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Dialogo } from '../compartilhado/dialogo';
import { Api } from '../core/api';
import { mensagemDeErro } from '../core/formatos';
import { Regras } from '../core/modelos';

@Component({
  selector: 'app-regras-dialogo',
  imports: [Dialogo, FormsModule],
  template: `
    <app-dialogo titulo="Regras do sorteio e dos alertas" (fechar)="fechar.emit()">
      @if (regras(); as r) {
        <form #form="ngForm" (ngSubmit)="form.valid && salvar(r)">
          <div class="flex flex-col gap-4 p-4 md:p-6">
            @for (c of campos; track c.campo) {
              <label class="rotulo">
                {{ c.nome }}
                <input
                  class="campo"
                  type="number"
                  step="1"
                  required
                  [name]="c.campo"
                  [min]="c.min"
                  [max]="c.max"
                  [(ngModel)]="r[c.campo]"
                />
              </label>
            }
            <p class="text-xs text-on-surface-variant">
              Na guerra e na Liga, o sorteio sempre exige todos os ataques.
            </p>
            @if (erro()) {
              <p class="text-sm text-error" role="alert">{{ erro() }}</p>
            }
          </div>
          <footer
            class="flex flex-col-reverse gap-2 border-t border-outline-variant bg-surface-container-low p-4 md:flex-row md:justify-end md:px-6"
          >
            <button type="button" class="botao" (click)="fechar.emit()">Cancelar</button>
            <button class="botao botao-primario" [disabled]="form.invalid || ocupado()">
              Salvar regras
            </button>
          </footer>
        </form>
      } @else {
        <p class="p-6 text-sm text-on-surface-variant" role="status">
          {{ atuais.error() ? 'Não foi possível carregar as regras.' : 'Carregando…' }}
        </p>
      }
    </app-dialogo>
  `,
})
export class RegrasDialogo {
  readonly salvo = output();
  readonly fechar = output();

  private readonly api = inject(Api);
  protected readonly atuais = httpResource<Regras>(() => '/api/regras');
  protected readonly regras = linkedSignal(() =>
    this.atuais.hasValue() ? { ...this.atuais.value() } : null,
  );
  protected readonly erro = signal('');
  protected readonly ocupado = signal(false);

  protected readonly campos: { campo: keyof Regras; nome: string; min: number; max: number }[] = [
    { campo: 'jogosMinimo', nome: 'Pontos mínimos nos Jogos do Clã', min: 0, max: 10000 },
    { campo: 'ataquesNaRaide', nome: 'Ataques em cada raide', min: 0, max: 6 },
    { campo: 'doacoesNoMes', nome: 'Doações no mês', min: 0, max: 100000 },
    { campo: 'diasNoCla', nome: 'Dias no clã', min: 0, max: 365 },
    {
      campo: 'diasSemAtividade',
      nome: 'Alertar após quantos dias sem atividade',
      min: 1,
      max: 365,
    },
  ];

  protected async salvar(regras: Regras) {
    this.ocupado.set(true);
    this.erro.set('');
    try {
      await this.api.salvarRegras(regras);
      this.salvo.emit();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
      this.ocupado.set(false);
    }
  }
}
