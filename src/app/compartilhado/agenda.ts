import { Component, computed, inject } from '@angular/core';

import { proximasDatas } from '../core/agenda';
import { ColetaStore } from '../core/coleta-store';
import { falta } from '../core/formatos';
import { Lacunas } from './lacunas';

/** Avisos ao abrir o app: próximas datas e períodos recentes sem coleta. */
@Component({
  selector: 'app-agenda',
  imports: [Lacunas],
  template: `
    <section aria-label="Próximas datas" class="flex flex-col gap-4">
      <app-lacunas [periodos]="recentes()" />
      <ul class="flex flex-wrap gap-2 text-xs">
        @for (e of proximas(); track e.nome) {
          <li class="cartao px-3 py-2">
            {{ e.nome }} em <strong class="text-primary tabular-nums">{{ e.falta }}</strong>
          </li>
        }
      </ul>
    </section>
  `,
})
export class Agenda {
  private readonly coleta = inject(ColetaStore);
  protected readonly proximas = computed(() => {
    const agora = this.coleta.agora();
    return proximasDatas(agora)
      .slice(0, 3)
      .map((e) => ({ nome: e.nome, falta: falta(new Date(e.quando).toISOString(), agora) }));
  });
  protected readonly recentes = computed(() => {
    const semanaPassada = this.coleta.agora() - 7 * 86_400_000;
    return this.coleta.lacunas().filter((l) => Date.parse(l.ate) > semanaPassada);
  });
}
