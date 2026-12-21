import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';

import { Cabecalho } from '../compartilhado/cabecalho';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { ListaPendentes } from '../compartilhado/lista-pendentes';
import { MensagemDialogo } from '../compartilhado/mensagem-dialogo';
import { ColetaStore } from '../core/coleta-store';
import { data, diaEHora, falta, numero, plural } from '../core/formatos';
import { Capital as DadosDaCapital, Pendente } from '../core/modelos';
import { cobraveis, totalDeAtaques } from '../core/pendencias';
import { Participacao } from './participacao';
import {
  DISTRITOS,
  aindaTem,
  mensagemDoGrupo,
  mensagemPrivada,
  naoAtacaram,
  nomeDaLiga,
} from './textos';

@Component({
  selector: 'app-capital',
  imports: [Cabecalho, ErroAoCarregar, ListaPendentes, MensagemDialogo, Participacao],
  templateUrl: './capital.html',
})
export class Capital {
  private readonly coleta = inject(ColetaStore);
  /** Nulo (204) antes da primeira coleta. */
  protected readonly capital = httpResource<DadosDaCapital | null>(() => '/api/capital');
  protected readonly dados = computed(() =>
    this.capital.hasValue() ? this.capital.value() : undefined,
  );
  protected readonly atual = computed(() => this.dados()?.raides[0]);
  protected readonly anteriores = computed(() => this.dados()?.raides.slice(1) ?? []);
  /** Pelo relógio, para a tela virar sozinha entre uma coleta e outra. */
  protected readonly emAndamento = computed(() => {
    const raide = this.atual();
    return !!raide && !raide.encerrada && this.coleta.agora() < Date.parse(raide.fim);
  });
  protected readonly tempo = computed(() => falta(this.atual()!.fim, this.coleta.agora()));
  protected readonly numeros = computed(() => {
    const r = this.atual()!;
    return [
      { nome: 'Ouro saqueado', valor: r.ouro },
      { nome: 'Ataques usados', valor: r.ataques },
      { nome: 'Distritos destruídos', valor: r.distritos },
      { nome: 'Raides concluídas', valor: r.concluidas },
    ];
  });
  protected readonly grupos = computed(() => {
    const pendentes = this.dados()?.pendentes ?? [];
    return [
      {
        titulo: 'Não atacaram',
        icone: 'warning',
        cor: 'text-error',
        lista: naoAtacaram(pendentes),
      },
      {
        titulo: this.emAndamento() ? 'Ainda têm ataques' : 'Deixaram ataques',
        icone: 'hourglass_bottom',
        cor: 'text-warning',
        lista: aindaTem(pendentes),
      },
    ].filter((g) => g.lista.length);
  });
  protected readonly restantes = computed(() => totalDeAtaques(this.dados()?.pendentes ?? []));
  protected readonly podeCobrar = computed(
    () => this.emAndamento() && cobraveis(this.dados()!.pendentes).length > 0,
  );
  protected readonly pico = computed(
    () => this.dados()?.distritos.find((d) => d.id === 70000000)?.nivel,
  );
  protected readonly mensagem = signal<string | null>(null);

  protected readonly data = data;
  protected readonly diaEHora = diaEHora;
  protected readonly numero = numero;
  protected readonly plural = plural;
  protected readonly nomeDaLiga = nomeDaLiga;
  protected readonly DISTRITOS = DISTRITOS;
  protected readonly naConta = (c: Pendente['contas'][number]) =>
    `${c.feitos} de ${c.feitos + c.restantes}`;
  protected readonly privada = (pessoa: Pendente) =>
    mensagemPrivada(this.atual()!, pessoa, this.coleta.agora());

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.capital.reload());
    });
  }

  protected escrever() {
    this.mensagem.set(mensagemDoGrupo(this.atual()!, this.dados()!.pendentes, Date.now()));
  }
}
