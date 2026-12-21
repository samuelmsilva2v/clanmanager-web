import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Cabecalho } from '../compartilhado/cabecalho';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { Lacunas } from '../compartilhado/lacunas';
import { MensagemDialogo } from '../compartilhado/mensagem-dialogo';
import { Api } from '../core/api';
import { ColetaStore } from '../core/coleta-store';
import { data, diaEHora, mensagemDeErro, mes, plural } from '../core/formatos';
import { Candidato, Sorteio as DadosDoSorteio } from '../core/modelos';
import { CartaoCandidato } from './cartao-candidato';
import { mensagemDoResultado, mensagemDosAptos } from './mensagens';
import { MotivoDialogo } from './motivo-dialogo';
import { RegrasDialogo } from './regras-dialogo';

const anoMes = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

@Component({
  selector: 'app-sorteio',
  imports: [
    Cabecalho,
    CartaoCandidato,
    ErroAoCarregar,
    FormsModule,
    Lacunas,
    MensagemDialogo,
    MotivoDialogo,
    RegrasDialogo,
    RouterLink,
  ],
  templateUrl: './sorteio.html',
})
export class Sorteio {
  private readonly api = inject(Api);
  private readonly coleta = inject(ColetaStore);

  private readonly hoje = new Date();
  /** O mês atual e o anterior, para quem esqueceu de sortear no último dia. */
  protected readonly meses = [
    anoMes(this.hoje),
    anoMes(new Date(this.hoje.getFullYear(), this.hoje.getMonth() - 1)),
  ];
  protected readonly mes = signal(this.meses[0]);
  protected readonly sorteio = httpResource<DadosDoSorteio>(() => `/api/sorteios/${this.mes()}`);
  protected readonly dados = computed(() =>
    this.sorteio.hasValue() ? this.sorteio.value() : undefined,
  );
  protected readonly resultado = computed(() =>
    this.dados()?.realizados.find((r) => r.mes === this.mes()),
  );
  protected readonly historico = computed(
    () => this.dados()?.realizados.filter((r) => r !== this.resultado()) ?? [],
  );

  protected readonly aptos = computed(
    () => this.dados()?.candidatos.filter((c) => c.participa) ?? [],
  );
  private readonly fora = computed(
    () => this.dados()?.candidatos.filter((c) => !c.participa) ?? [],
  );
  protected readonly grupos = computed(() => {
    const decidir = (c: Candidato) => c.grupo === 'DECIDIR' && !c.ajuste && !c.impedimento;
    return [
      {
        titulo: 'Para você decidir',
        ajuda: 'Faltam dados da coleta. Sem uma decisão sua, estas pessoas ficam fora.',
        lista: this.fora().filter(decidir),
      },
      { titulo: 'Concorrendo', ajuda: '', lista: this.aptos() },
      {
        titulo: 'Fora do sorteio',
        ajuda: 'Você pode incluir alguém informando o motivo.',
        lista: this.fora().filter((c) => !decidir(c)),
      },
    ].filter((g) => g.lista.length);
  });
  /** Períodos sem coleta que tocam o mês escolhido. */
  protected readonly lacunas = computed(() =>
    this.coleta
      .lacunas()
      .filter((l) => anoMes(new Date(l.de)) <= this.mes() && anoMes(new Date(l.ate)) >= this.mes()),
  );

  protected readonly decisao = signal<{ candidato: Candidato; incluir: boolean } | null>(null);
  protected readonly janela = signal<'refazer' | 'regras' | null>(null);
  protected readonly mensagem = signal<string | null>(null);
  protected readonly erro = signal('');
  protected readonly ocupado = signal(false);

  protected readonly data = data;
  protected readonly diaEHora = diaEHora;
  protected readonly nomeDoMes = mes;
  protected readonly plural = plural;

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.sorteio.reload());
    });
  }

  protected async sortear() {
    await this.executar(() => this.api.sortear(this.mes()));
  }

  protected async desfazer(candidato: Candidato) {
    await this.executar(() => this.api.desfazerAjuste(this.mes(), candidato.pessoaId));
  }

  protected readonly refazer = async (motivo: string) => {
    await this.api.sortear(this.mes(), motivo);
    this.sorteio.reload();
  };

  protected readonly ajustar = async (motivo: string) => {
    const { candidato, incluir } = this.decisao()!;
    await this.api.ajustarSorteio(this.mes(), candidato.pessoaId, incluir, motivo);
    this.sorteio.reload();
  };

  protected mostrarAptos() {
    this.mensagem.set(
      mensagemDosAptos(
        this.mes(),
        this.aptos().map((c) => c.nome),
      ),
    );
  }

  protected mostrarResultado() {
    this.mensagem.set(mensagemDoResultado(this.resultado()!));
  }

  protected salvouRegras() {
    this.janela.set(null);
    this.sorteio.reload();
  }

  private async executar(acao: () => Promise<unknown>) {
    this.ocupado.set(true);
    this.erro.set('');
    try {
      await acao();
      this.sorteio.reload();
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }
}
