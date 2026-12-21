import { Component, computed, input } from '@angular/core';

import { data } from '../core/formatos';
import { Pessoa } from '../core/modelos';

@Component({
  selector: 'app-selo-situacao',
  template: `
    <span class="selo {{ visual().cor }}">
      <span class="icone text-base" aria-hidden="true">{{ visual().icone }}</span>
      {{ visual().texto }}
    </span>
  `,
})
export class SeloSituacao {
  readonly pessoa = input.required<Pessoa>();
  protected readonly visual = computed(() => {
    const { situacao, ausenteAte } = this.pessoa();
    switch (situacao) {
      case 'ATIVO':
        return {
          cor: 'bg-success-container text-on-success-container',
          icone: 'check_circle',
          texto: 'Ativo',
        };
      case 'AUSENTE':
        return {
          cor: 'bg-warning-container text-on-warning-container',
          icone: 'flight_takeoff',
          texto: `Ausente até ${data(ausenteAte!)}`,
        };
      case 'EX_MEMBRO':
        return {
          cor: 'bg-error-container text-on-error-container',
          icone: 'person_off',
          texto: 'Ex-membro',
        };
    }
  });
}
