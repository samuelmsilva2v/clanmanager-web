import { Component, input } from '@angular/core';

import { diaEHora } from '../core/formatos';
import { SituacaoDaColeta } from '../core/modelos';

/** Avisa dos períodos em que o app ficou desligado. */
@Component({
  selector: 'app-lacunas',
  template: `
    @if (periodos().length) {
      <div class="flex gap-2 rounded-lg bg-warning-container p-4 text-sm text-on-warning-container">
        <span class="icone" aria-hidden="true">cloud_off</span>
        <div>
          <p class="font-semibold">
            O app ficou sem coletar; pode faltar histórico destes períodos
          </p>
          @for (p of periodos(); track p.de) {
            <p>De {{ diaEHora(p.de) }} a {{ diaEHora(p.ate) }}</p>
          }
        </div>
      </div>
    }
  `,
})
export class Lacunas {
  readonly periodos = input.required<SituacaoDaColeta['lacunas']>();
  protected readonly diaEHora = diaEHora;
}
