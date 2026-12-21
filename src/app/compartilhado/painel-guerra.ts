import { Component, computed, inject, input, signal } from '@angular/core';

import { ColetaStore } from '../core/coleta-store';
import { diaEHora, falta, plural } from '../core/formatos';
import { GuerraAtual, Pendente } from '../core/modelos';
import { cobraveis, totalDeAtaques } from '../core/pendencias';
import { mensagemDoGrupo, mensagemPrivada } from '../guerra/mensagens';
import { ListaPendentes } from './lista-pendentes';
import { MensagemDialogo } from './mensagem-dialogo';

/** Placar, tempo, quem falta atacar e ataques feitos: na guerra normal e no dia da Liga. */
@Component({
  selector: 'app-painel-guerra',
  imports: [ListaPendentes, MensagemDialogo],
  host: { class: 'flex flex-col gap-6' },
  templateUrl: './painel-guerra.html',
})
export class PainelGuerra {
  readonly guerra = input.required<GuerraAtual>();
  /** Ex.: "Liga, dia 3 de 7"; abre também a mensagem do grupo. */
  readonly rotulo = input('');

  private readonly coleta = inject(ColetaStore);
  /** Texto da janela aberta, montado no clique. */
  protected readonly mensagem = signal<string | null>(null);

  /** Pelo relógio, para a tela virar sozinha entre uma coleta e outra. */
  protected readonly estado = computed(() => {
    const g = this.guerra();
    if (g.estado === 'ENCERRADA') return g.estado;
    const agora = this.coleta.agora();
    if (agora >= Date.parse(g.fim)) return 'ENCERRADA';
    return agora >= Date.parse(g.inicio) ? 'EM_ANDAMENTO' : 'PREPARACAO';
  });

  protected readonly placar = computed(() => {
    const g = this.guerra();
    const diferenca = g.nos.estrelas - g.eles.estrelas || g.nos.destruicao - g.eles.destruicao;
    const encerrada = this.estado() === 'ENCERRADA';
    if (diferenca > 0) return encerrada ? 'Vitória' : 'Vencendo';
    if (diferenca < 0) return encerrada ? 'Derrota' : 'Perdendo';
    return encerrada ? 'Empate' : 'Empatando';
  });

  protected readonly relogio = computed(() => {
    const g = this.guerra();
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
        this.estado()
      ],
  );
  protected readonly ataquesRestantes = computed(() => totalDeAtaques(this.guerra().pendentes));
  protected readonly podeCobrar = computed(
    () => this.estado() === 'EM_ANDAMENTO' && cobraveis(this.guerra().pendentes).length > 0,
  );

  protected readonly plural = plural;
  protected readonly porcento = (n: number) =>
    `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

  protected escrever() {
    this.mensagem.set(mensagemDoGrupo(this.guerra(), Date.now(), this.rotulo()));
  }

  protected readonly naConta = (conta: Pendente['contas'][number]) =>
    plural(conta.restantes, 'ataque', 'ataques');
  protected readonly privada = (pessoa: Pendente) =>
    mensagemPrivada(this.guerra(), pessoa, this.coleta.agora());
}
