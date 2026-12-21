import { Routes } from '@angular/router';

import { Ficha } from './ficha/ficha';
import { Membros } from './membros/membros';

export const routes: Routes = [
  { path: 'membros', component: Membros, title: 'Membros — Clan Manager' },
  { path: 'membros/:id', component: Ficha, title: 'Ficha — Clan Manager' },
  { path: '**', redirectTo: 'membros' },
];
