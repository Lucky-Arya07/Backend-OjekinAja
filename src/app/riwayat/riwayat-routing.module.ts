import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RiwayatUserPage } from './riwayat.page';

const routes: Routes = [
  {
    path: '',
    component: RiwayatUserPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
// ✅ NAMA CLASS SINKRON DENGAN FILE MODULE USER
export class RiwayatUserPageRoutingModule {}