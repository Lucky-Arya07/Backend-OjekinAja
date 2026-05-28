import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { GosendPage } from './gosend.page';

const routes: Routes = [
  {
    path: '',
    component: GosendPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GosendPageRoutingModule {}
