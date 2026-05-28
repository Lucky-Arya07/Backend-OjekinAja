import { Component, OnInit, OnDestroy } from '@angular/core';
import { ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave } from '@ionic/angular';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api'; 
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login-driver',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class LoginDriverPage implements OnInit, OnDestroy, ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave {
  email = '';
  password = '';

  constructor(
    private router: Router,
    private apiService: ApiService 
  ) { }

  ngOnInit() {
    console.log('LoginDriverPage ngOnInit');
  }

  ionViewWillEnter() {
    console.log('LoginDriverPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.log('LoginDriverPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.log('LoginDriverPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.log('LoginDriverPage ionViewDidLeave');
  }

  ngOnDestroy() {
    console.log('LoginDriverPage ngOnDestroy');
  }

  goLogin() {
    if (!this.email.trim() || !this.password.trim()) {
      alert('Mohon isi email dan password Driver!');
      return;
    }

    const payload = {
      email: this.email,
      password: this.password
    };

    console.log('Login Driver payload:', payload);

    this.apiService.loginDriver(payload).subscribe({
      next: (response: any) => {
        if (response && response.status === 'success') {
          // 🌟 Menyimpan session driver untuk menangkap sinyal orderan realtime
          localStorage.setItem('userId', response.data.driver_id); 
          localStorage.setItem('datUsername', response.data.driver_nama || this.email);
          localStorage.setItem('userRole', 'driver');
          
          alert('Login Driver Berhasil!');
          
          // 🌟 PERBAIKAN NAVIGASI: Membuka layout utama tabs terlebih dahulu, lalu memuat halaman home-driver
          this.router.navigate(['/tabs/home-driver']); 
        } else {
          alert(response?.message || 'Login Driver Gagal!');
        }
      },
      error: (err: any) => {
        console.error('API Driver Eror:', err);
        alert(err.error?.message || 'Gagal terhubung ke server driver.');
      }
    });
  }

  goRegister() {
    this.router.navigate(['/register-Driver']); 
  }
}