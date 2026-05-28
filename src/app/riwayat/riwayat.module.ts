import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

// ✅ Mengimpor RiwayatUserPageRoutingModule (SINKRON)
import { RiwayatUserPageRoutingModule } from './riwayat-routing.module';
import { RiwayatUserPage } from './riwayat.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RiwayatUserPageRoutingModule, // ✅ Terdaftar di sini
    RiwayatUserPage               // ✅ Terdaftar di sini karena Standalone Component
  ],
  declarations: []               // ⚠️ Wajib kosong
})
export class RiwayatUserPageModule {}