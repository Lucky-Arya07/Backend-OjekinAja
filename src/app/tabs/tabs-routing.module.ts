import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'home',
        loadComponent: () => import('../home/home.page').then(m => m.HomePage)
      },
      {
        path: 'riwayat',
        loadComponent: () => import('../riwayat/riwayat.page').then(m => m.RiwayatUserPage)
      },
      {
        path: 'kontak-masuk',
        loadComponent: () => import('../kontak-masuk/kontak-masuk.page').then(m => m.KontakMasukPage)
      },
      {
        path: '',
        redirectTo: '/tabs/home',
        pathMatch: 'full'
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule {}
