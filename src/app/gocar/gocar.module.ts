import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { GocarPageRoutingModule } from './gocar-routing.module';

import { GocarPage } from './gocar.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    GocarPageRoutingModule,
    GocarPage
  ]
})
export class GocarPageModule {}
