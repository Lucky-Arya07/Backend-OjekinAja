import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { GoridePage } from './goride.page';

const routes: Routes = [
  {
    path: '',
    component: GoridePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GoridePageRoutingModule {}
