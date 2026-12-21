import { Routes } from '@angular/router';

import { Capital } from './capital/capital';
import { Ficha } from './ficha/ficha';
import { Guerra } from './guerra/guerra';
import { Jogos } from './jogos/jogos';
import { Liga } from './liga/liga';
import { Membros } from './membros/membros';
import { Mudancas } from './mudancas/mudancas';
import { Sorteio } from './sorteio/sorteio';

export const routes: Routes = [
  { path: 'guerra', component: Guerra, title: 'Guerra — Clan Manager' },
  { path: 'liga', component: Liga, title: 'Liga — Clan Manager' },
  { path: 'mudancas', component: Mudancas, title: 'Mudanças — Clan Manager' },
  { path: 'capital', component: Capital, title: 'Capital — Clan Manager' },
  { path: 'jogos', component: Jogos, title: 'Jogos do Clã — Clan Manager' },
  { path: 'sorteio', component: Sorteio, title: 'Sorteio — Clan Manager' },
  { path: 'membros', component: Membros, title: 'Membros — Clan Manager' },
  { path: 'membros/:id', component: Ficha, title: 'Ficha — Clan Manager' },
  { path: '**', redirectTo: 'guerra' },
];
