import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';

import { Agenda } from '../compartilhado/agenda';
import { Cabecalho } from '../compartilhado/cabecalho';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { ListaPendentes } from '../compartilhado/lista-pendentes';
import { MensagemDialogo } from '../compartilhado/mensagem-dialogo';
import { ColetaStore } from '../core/coleta-store';
import { diaEHora, falta, plural } from '../core/formatos';
import { GuerraAtual, Pendente } from '../core/modelos';
import { cobraveis, totalDeAtaques } from '../core/pendencias';
import { mensagemDoGrupo, mensagemPrivada } from './mensagens';

@Component({
  selector: 'app-guerra',
  imports: [Agenda, Cabecalho, ErroAoCarregar, ListaPendentes, MensagemDialogo],
  templateUrl: './guerra.html',
})
export class Guerra {
  protected readonly coleta = inject(ColetaStore);
  /** Nulo (204) enquanto o clã não tiver nenhuma guerra. */
  protected readonly guerra = httpResource<GuerraAtual | null>(() => '/api/guerra');
  protected readonly dados = computed(() =>
    this.guerra.hasValue() ? this.guerra.value() : undefined,
  );
  /** Texto da janela aberta, montado no clique. */
  protected readonly mensagem = signal<string | null>(null);

  /** Pelo relógio, para a tela virar sozinha entre uma coleta e outra. */
  protected readonly estado = computed(() => {
    const g = this.dados();
    if (!g || g.estado === 'ENCERRADA') return g?.estado;
    const agora = this.coleta.agora();
    if (agora >= Date.parse(g.fim)) return 'ENCERRADA';
    return agora >= Date.parse(g.inicio) ? 'EM_ANDAMENTO' : 'PREPARACAO';
  });

  protected readonly placar = computed(() => {
    const g = this.dados();
    if (!g) return '';
    const diferenca = g.nos.estrelas - g.eles.estrelas || g.nos.destruicao - g.eles.destruicao;
    const encerrada = this.estado() === 'ENCERRADA';
    if (diferenca > 0) return encerrada ? 'Vitória' : 'Vencendo';
    if (diferenca < 0) return encerrada ? 'Derrota' : 'Perdendo';
    return encerrada ? 'Empate' : 'Empatando';
  });

  protected readonly relogio = computed(() => {
    const g = this.dados()!;
    switch (this.estado()) {
      case 'PREPARACAO':
        return {
          rotulo: 'Começa em',
          valor: falta(g.inicio, this.coleta.agora()),
          quando: diaEHora(g.inicio),
        };
      case 'EM_ANDAMENTO':
        return {
          rotulo: 'Tempo restante',
          valor: falta(g.fim, this.coleta.agora()),
          quando: `Encerra ${diaEHora(g.fim)}`,
        };
      default:
        return { rotulo: 'Situação', valor: 'Encerrada', quando: diaEHora(g.fim) };
    }
  });

  protected readonly tituloDaLista = computed(
    () =>
      ({ PREPARACAO: 'Escalados', EM_ANDAMENTO: 'Falta atacar', ENCERRADA: 'Não atacaram' })[
        this.estado()!
      ],
  );
  protected readonly ataquesRestantes = computed(() =>
    totalDeAtaques(this.dados()?.pendentes ?? []),
  );
  protected readonly podeCobrar = computed(
    () => this.estado() === 'EM_ANDAMENTO' && cobraveis(this.dados()!.pendentes).length > 0,
  );

  protected readonly plural = plural;
  protected readonly porcento = (n: number) =>
    `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.guerra.reload());
    });
  }

  protected escrever() {
    this.mensagem.set(mensagemDoGrupo(this.dados()!, Date.now()));
  }

  protected readonly naConta = (conta: Pendente['contas'][number]) =>
    plural(conta.restantes, 'ataque', 'ataques');
  protected readonly privada = (pessoa: Pendente) =>
    mensagemPrivada(this.dados()!, pessoa, this.coleta.agora());
}
