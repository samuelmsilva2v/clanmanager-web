import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Cabecalho } from '../compartilhado/cabecalho';
import { Dialogo } from '../compartilhado/dialogo';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { PessoaDialogo } from '../compartilhado/pessoa-dialogo';
import { SeloSituacao } from '../compartilhado/selo-situacao';
import { Api } from '../core/api';
import { ColetaStore } from '../core/coleta-store';
import { data, mensagemDeErro, nomeDoCargo, whatsapp } from '../core/formatos';
import { Ficha as DadosDaFicha } from '../core/modelos';
import { ContaDialogo } from './conta-dialogo';
import { Aba, linhas } from './linhas';

@Component({
  selector: 'app-ficha',
  imports: [
    Cabecalho,
    ContaDialogo,
    Dialogo,
    ErroAoCarregar,
    FormsModule,
    PessoaDialogo,
    RouterLink,
    SeloSituacao,
  ],
  templateUrl: './ficha.html',
})
export class Ficha {
  /** Vem da rota. */
  readonly id = input.required<string>();

  private readonly api = inject(Api);
  private readonly coleta = inject(ColetaStore);
  private readonly router = inject(Router);
  protected readonly ficha = httpResource<DadosDaFicha>(() => `/api/pessoas/${this.id()}`);
  protected readonly dados = computed(() =>
    this.ficha.hasValue() ? this.ficha.value() : undefined,
  );

  protected readonly abas: { id: Aba; nome: string }[] = [
    { id: 'guerras', nome: 'Guerras' },
    { id: 'liga', nome: 'Liga' },
    { id: 'raides', nome: 'Raides' },
    { id: 'jogos', nome: 'Jogos' },
    { id: 'doacoes', nome: 'Doações' },
  ];
  protected readonly aba = signal<Aba>('guerras');
  protected readonly linhas = computed(() => {
    const dados = this.dados();
    return dados ? linhas(dados.historico, this.aba()) : [];
  });

  protected readonly janela = signal<'editar' | 'conta' | 'apagar' | null>(null);
  protected readonly nota = signal('');
  protected readonly erro = signal('');
  protected readonly ocupado = signal(false);

  protected readonly cargo = nomeDoCargo;
  protected readonly data = data;
  protected readonly whatsapp = whatsapp;
  protected readonly aceita = { SIM: 'sim', NAO: 'não', AVALIAR: 'avaliar na hora' };

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.ficha.reload());
    });
  }

  protected salvou() {
    this.janela.set(null);
    this.ficha.reload();
  }

  protected desvincular = (tag: string) =>
    this.executar(async () => {
      await this.api.desvincularConta(this.id(), tag);
      this.ficha.reload();
    });

  protected tornarPrincipal = (tag: string) =>
    this.executar(async () => {
      await this.api.tornarPrincipal(this.id(), tag);
      this.ficha.reload();
    });

  protected anotar = () =>
    this.executar(async () => {
      await this.api.anotar(this.id(), this.nota());
      this.nota.set('');
      this.ficha.reload();
    });

  protected apagar = () =>
    this.executar(async () => {
      await this.api.apagarPessoa(this.id());
      await this.router.navigate(['/membros']);
    });

  private async executar(acao: () => Promise<unknown>) {
    this.ocupado.set(true);
    this.erro.set('');
    try {
      await acao();
    } catch (e) {
      this.janela.set(null);
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }
}
