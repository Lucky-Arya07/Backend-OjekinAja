import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { LoginPageRoutingModule } from './login-routing.module';

// ✅ GANTI LoginPage MENJADI LoginUserPage Sesuai Isi login.page.ts Kamu
import { LoginUserPage } from './login.page'; 

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LoginPageRoutingModule,
    LoginUserPage // ✅ Dipindahkan ke sini karena tipenya Standalone
  ],
  declarations: [] // Biarkan kosong seperti ini
})
export class LoginPageModule {}