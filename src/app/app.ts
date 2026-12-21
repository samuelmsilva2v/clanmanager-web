import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { Dialogo } from './compartilhado/dialogo';
import { ColetaStore } from './core/coleta-store';

@Component({
  selector: 'app-root',
  imports: [Dialogo, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-dvh pb-20 lg:pb-0 lg:pl-60">
      <aside
        class="fixed inset-y-0 left-0 hidden w-60 flex-col justify-between overflow-y-auto border-r border-outline-variant bg-surface-container-low p-4 lg:flex"
      >
        <div class="flex flex-col gap-6">
          <div class="flex items-center gap-2 p-2">
            <span
              class="grid size-10 place-items-center rounded-lg bg-primary-container text-on-primary"
            >
              <span class="icone" aria-hidden="true">shield</span>
            </span>
            <div class="min-w-0">
              <p class="font-semibold">Clan Manager</p>
              <p class="truncate text-xs text-on-surface-variant">{{ dadosDoCla()?.nome }}</p>
            </div>
          </div>
          <nav aria-label="Menu principal" class="flex flex-col gap-1">
            @for (item of menu; track item.rota) {
              <a
                [routerLink]="item.rota"
                routerLinkActive="border-outline-variant bg-surface-container-high text-primary"
                ariaCurrentWhenActive="page"
                class="flex min-h-12 items-center gap-2 rounded-lg border border-transparent px-4 text-sm font-semibold hover:bg-surface-container"
              >
                <span class="icone" aria-hidden="true">{{ item.icone }}</span>
                {{ item.nome }}
              </a>
            }
          </nav>
        </div>
        <div class="border-t border-outline-variant px-2 pt-4">
          <p class="text-xs text-on-surface-variant">Tag do clã</p>
          <p class="font-mono text-sm text-primary">{{ dadosDoCla()?.tag }}</p>
          <p class="mt-4 text-xs text-outline">
            Este material não é oficial e não é endossado pela Supercell.
            <a
              class="underline"
              href="https://www.supercell.com/fan-content-policy"
              target="_blank"
              rel="noopener"
              >Política de Conteúdo de Fãs</a
            >
          </p>
        </div>
      </aside>

      <router-outlet />

      <nav
        aria-label="Menu inferior"
        class="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-outline-variant bg-surface-container-low pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        @for (item of noCelular; track item.rota) {
          <a
            [routerLink]="item.rota"
            routerLinkActive="text-primary"
            ariaCurrentWhenActive="page"
            class="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium"
          >
            <span class="icone" aria-hidden="true">{{ item.icone }}</span>
            {{ item.nome }}
          </a>
        }
        <button
          type="button"
          class="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium"
          (click)="maisAberto.set(true)"
        >
          <span class="icone" aria-hidden="true">menu</span>
          Mais
        </button>
      </nav>

      @if (maisAberto()) {
        <app-dialogo titulo="Mais" (fechar)="maisAberto.set(false)">
          <nav aria-label="Outras telas" class="flex flex-col gap-1 p-4">
            @for (item of emMais; track item.rota) {
              <a
                [routerLink]="item.rota"
                routerLinkActive="text-primary"
                ariaCurrentWhenActive="page"
                class="flex min-h-12 items-center gap-2 rounded-lg px-4 text-sm font-semibold hover:bg-surface-container-high"
                (click)="maisAberto.set(false)"
              >
                <span class="icone text-primary" aria-hidden="true">{{ item.icone }}</span>
                {{ item.nome }}
              </a>
            }
          </nav>
        </app-dialogo>
      }
    </div>
  `,
})
export class App {
  private readonly coleta = inject(ColetaStore);
  private readonly cla = httpResource<{ tag: string; nome: string | null }>(() => '/api/cla');
  protected readonly dadosDoCla = computed(() =>
    this.cla.hasValue() ? this.cla.value() : undefined,
  );

  protected readonly menu = [
    { nome: 'Guerra', icone: 'swords', rota: '/guerra' },
    { nome: 'Liga', icone: 'emoji_events', rota: '/liga', emMais: true },
    { nome: 'Capital', icone: 'castle', rota: '/capital' },
    { nome: 'Jogos', icone: 'sports_esports', rota: '/jogos' },
    { nome: 'Sorteio', icone: 'confirmation_number', rota: '/sorteio', emMais: true },
    { nome: 'Membros', icone: 'group', rota: '/membros' },
    { nome: 'Mudanças', icone: 'history', rota: '/mudancas', emMais: true },
  ];
  protected readonly noCelular = this.menu.filter((item) => !item.emMais);
  protected readonly emMais = this.menu.filter((item) => item.emMais);
  protected readonly maisAberto = signal(false);

  constructor() {
    effect(() => {
      this.coleta.versao();
      untracked(() => this.cla.reload());
    });
  }
}
