import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { GocarPage } from './gocar.page';

const routes: Routes = [
  {
    path: '',
    component: GocarPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GocarPageRoutingModule {}
