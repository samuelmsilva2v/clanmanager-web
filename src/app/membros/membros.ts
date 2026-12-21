import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Cabecalho } from '../compartilhado/cabecalho';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { PessoaDialogo } from '../compartilhado/pessoa-dialogo';
import { SeloSituacao } from '../compartilhado/selo-situacao';
import { ColetaStore } from '../core/coleta-store';
import { nomeDoCargo } from '../core/formatos';
import { Conta, Membros as DadosDosMembros } from '../core/modelos';
import { Filtro, filtrar } from './filtro';
import { VincularDialogo } from './vincular-dialogo';

@Component({
  selector: 'app-membros',
  imports: [
    Cabecalho,
    ErroAoCarregar,
    FormsModule,
    PessoaDialogo,
    RouterLink,
    SeloSituacao,
    VincularDialogo,
  ],
  templateUrl: './membros.html',
})
export class Membros {
  private readonly coleta = inject(ColetaStore);
  private readonly router = inject(Router);
  protected readonly membros = httpResource<DadosDosMembros>(() => '/api/pessoas');

  protected readonly filtros: { nome: string; valor: Filtro }[] = [
    { nome: 'Todos', valor: null },
    { nome: 'Ativos', valor: 'ATIVO' },
    { nome: 'Ausentes', valor: 'AUSENTE' },
    { nome: 'Ex-membros', valor: 'EX_MEMBRO' },
    { nome: 'Com alerta', valor: 'ALERTA' },
  ];
  protected readonly filtro = signal<Filtro>(null);
  protected readonly busca = signal('');
  protected readonly criando = signal(false);
  protected readonly vinculando = signal<Conta | null>(null);

  protected readonly dados = computed(() =>
    this.membros.hasValue() ? this.membros.value() : undefined,
  );
  protected readonly visiveis = computed(() =>
    filtrar(this.dados()?.pessoas ?? [], this.busca(), this.filtro()),
  );
  protected readonly contasNoCla = computed(() => {
    const dados = this.dados();
    if (!dados) return 0;
    const comDono = dados.pessoas.flatMap((p) => p.contas).filter((c) => c.noCla);
    return comDono.length + dados.semDono.length;
  });
  protected readonly cargo = nomeDoCargo;

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.membros.reload());
    });
  }

  protected abrir(id: string) {
    this.router.navigate(['/membros', id]);
  }

  protected vinculou() {
    this.vinculando.set(null);
    this.membros.reload();
  }
}
