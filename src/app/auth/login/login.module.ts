import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { LoginPageRoutingModule } from './login-routing.module';

// ✅ GANTI LoginPage menjadi LoginDriverPage di sini
import { LoginDriverPage } from './login.page'; 

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LoginPageRoutingModule,
    LoginDriverPage // ✅ GANTI JUGA DI SINI (karena standalone: true)
  ],
  declarations: [] // Tetap kosongkan bagian ini
})
export class LoginPageModule {}