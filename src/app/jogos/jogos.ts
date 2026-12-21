import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, untracked } from '@angular/core';

import { Cabecalho } from '../compartilhado/cabecalho';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { ColetaStore } from '../core/coleta-store';
import { diaEHora, falta, mes, numero, plural } from '../core/formatos';
import { JogosDoCla } from '../core/modelos';
import { TabelaJogos } from './tabela-jogos';

@Component({
  selector: 'app-jogos',
  imports: [Cabecalho, ErroAoCarregar, TabelaJogos],
  templateUrl: './jogos.html',
})
export class Jogos {
  private readonly coleta = inject(ColetaStore);
  protected readonly jogos = httpResource<JogosDoCla>(() => '/api/jogos');
  protected readonly dados = computed(() =>
    this.jogos.hasValue() ? this.jogos.value() : undefined,
  );
  protected readonly atual = computed(() => this.dados()?.edicoes[0]);
  protected readonly anteriores = computed(() => this.dados()?.edicoes.slice(1) ?? []);
  protected readonly emAndamento = computed(() => {
    const edicao = this.atual();
    return !!edicao && this.coleta.agora() < Date.parse(edicao.fim);
  });
  protected readonly restam = computed(() =>
    falta(
      this.emAndamento() ? this.atual()!.fim : this.dados()!.proximoInicio,
      this.coleta.agora(),
    ),
  );

  protected readonly diaEHora = diaEHora;
  protected readonly mes = mes;
  protected readonly numero = numero;
  protected readonly plural = plural;

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.jogos.reload());
    });
  }
}
