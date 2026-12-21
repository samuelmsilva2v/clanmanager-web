import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Cabecalho } from '../compartilhado/cabecalho';
import { ErroAoCarregar } from '../compartilhado/erro-ao-carregar';
import { PessoaDialogo } from '../compartilhado/pessoa-dialogo';
import { ColetaStore } from '../core/coleta-store';
import { Conta, Membros, Mudanca, Pessoa } from '../core/modelos';
import { VincularDialogo } from '../membros/vincular-dialogo';
import { Filtro, descrever, movimento, porDia } from './linha-do-tempo';

@Component({
  selector: 'app-mudancas',
  imports: [Cabecalho, ErroAoCarregar, FormsModule, PessoaDialogo, RouterLink, VincularDialogo],
  templateUrl: './mudancas.html',
})
export class Mudancas {
  private readonly coleta = inject(ColetaStore);
  protected readonly mudancas = httpResource<Mudanca[]>(() => '/api/mudancas');
  private readonly membros = httpResource<Membros>(() => '/api/pessoas');

  protected readonly dados = computed(() =>
    this.mudancas.hasValue() ? this.mudancas.value() : undefined,
  );
  protected readonly pessoas = computed(() =>
    this.membros.hasValue() ? this.membros.value().pessoas : [],
  );
  protected readonly filtros: { nome: string; valor: Filtro }[] = [
    { nome: 'Todas', valor: 'TODAS' },
    { nome: 'Entradas e saídas', valor: 'MEMBROS' },
    { nome: 'Cargos', valor: 'CARGOS' },
    { nome: 'Nomes', valor: 'NOMES' },
  ];
  protected readonly filtro = signal<Filtro>('TODAS');
  protected readonly busca = signal('');
  protected readonly dias = computed(() => porDia(this.dados() ?? [], this.filtro(), this.busca()));
  protected readonly resumo = computed(() => {
    const m = movimento(this.dados() ?? [], this.coleta.agora());
    return [
      { nome: 'Entradas', valor: `+${m.entradas}`, cor: 'text-success' },
      { nome: 'Saídas', valor: `−${m.saidas}`, cor: 'text-error' },
      {
        nome: 'Saldo',
        valor: `${m.saldo > 0 ? '+' : m.saldo < 0 ? '−' : ''}${Math.abs(m.saldo)}`,
        cor: 'text-primary',
      },
    ];
  });

  protected readonly vinculando = signal<Conta | null>(null);
  protected readonly editando = signal<Pessoa | null>(null);

  protected readonly descrever = descrever;
  protected readonly visual: Record<Mudanca['tipo'], { icone: string; cor: string }> = {
    ENTROU: { icone: 'login', cor: 'bg-success-container text-on-success-container' },
    SAIU: { icone: 'logout', cor: 'bg-error-container text-on-error-container' },
    PROMOVIDO: { icone: 'arrow_upward', cor: 'bg-success-container text-on-success-container' },
    REBAIXADO: { icone: 'arrow_downward', cor: 'bg-warning-container text-on-warning-container' },
    NOME: { icone: 'badge', cor: 'bg-surface-container-highest text-primary' },
  };
  protected readonly hora = (iso: string) =>
    new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.recarregar());
    });
  }

  /** Só quem ficou sem nenhuma conta no clã tem motivo de saída a registrar. */
  protected exMembro(m: Mudanca) {
    return m.tipo === 'SAIU'
      ? this.pessoas().find((p) => p.id === m.pessoaId && p.situacao === 'EX_MEMBRO')
      : undefined;
  }

  protected salvou() {
    this.vinculando.set(null);
    this.editando.set(null);
    this.recarregar();
  }

  private recarregar() {
    this.mudancas.reload();
    this.membros.reload();
  }
}
