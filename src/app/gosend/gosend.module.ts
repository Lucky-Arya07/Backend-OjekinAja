import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { GosendPageRoutingModule } from './gosend-routing.module';

import { GosendPage } from './gosend.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    GosendPageRoutingModule,
    GosendPage
  ]
})
export class GosendPageModule {}
