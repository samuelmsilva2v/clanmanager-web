import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, untracked } from '@angular/core';

import { Cabecalho } from '../compartilhado/cabecalho';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { PainelGuerra } from '../compartilhado/painel-guerra';
import { ColetaStore } from '../core/coleta-store';
import { diaEHora, mes, nomeDaLiga, plural } from '../core/formatos';
import { Liga as Temporada, LigaDoCla } from '../core/modelos';
import { Classificacao, ResumoLiga } from './tabelas';

@Component({
  selector: 'app-liga',
  imports: [Cabecalho, Classificacao, ErroAoCarregar, PainelGuerra, ResumoLiga],
  templateUrl: './liga.html',
})
export class Liga {
  private readonly coleta = inject(ColetaStore);
  protected readonly liga = httpResource<LigaDoCla>(() => '/api/liga');
  protected readonly dados = computed(() => (this.liga.hasValue() ? this.liga.value() : undefined));
  protected readonly atual = computed(() => this.dados()?.temporadas[0]);
  protected readonly anteriores = computed(() => this.dados()?.temporadas.slice(1) ?? []);
  protected readonly rotulo = computed(() => {
    const t = this.atual()!;
    return `Liga, dia ${t.dia} de ${t.dias}`;
  });

  protected readonly diaEHora = diaEHora;
  protected readonly mes = mes;
  protected readonly nomeDaLiga = nomeDaLiga;
  protected readonly plural = plural;
  protected readonly posicao = (t: Temporada) => t.classificacao.findIndex((c) => c.nosso) + 1;
  protected readonly estrelas = (t: Temporada) =>
    t.classificacao.find((c) => c.nosso)?.estrelas ?? 0;

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.liga.reload());
    });
  }
}
