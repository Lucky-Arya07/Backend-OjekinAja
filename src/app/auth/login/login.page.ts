import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api'; 

// 🌟 PERBAIKAN STANDALONE: Impor seluruh komponen UI yang dipakai di file HTML secara spesifik
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonCard, 
  IonCardHeader, 
  IonCardTitle, 
  IonCardSubtitle, 
  IonCardContent, 
  IonInput, 
  IonButton, 
  IonIcon 
} from '@ionic/angular/standalone';

// 🌟 PERBAIKAN IKON: Registrasi ikon login agar tidak memicu eror Invalid URL / Freeze
import { addIcons } from 'ionicons';
import { peopleOutline, logInOutline, personAddOutline } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  // 🌟 JANGAN LUPA: Daftarkan semua komponen di dalam array imports ini
  imports: [
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonContent, 
    IonCard, 
    IonCardHeader, 
    IonCardTitle, 
    IonCardSubtitle, 
    IonCardContent, 
    IonInput, 
    IonButton, 
    IonIcon,
    CommonModule, 
    FormsModule
  ]
})
export class LoginUserPage implements OnInit {
  email = '';
  password = '';

  constructor(
    private router: Router,
    private apiService: ApiService 
  ) { 
    // Mendaftarkan seluruh ikon yang ada di tombol dan header card login
    addIcons({ peopleOutline, logInOutline, personAddOutline });
  }

  ionViewWillEnter() {
    console.info('[USER] LoginPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] LoginPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.info('[USER] LoginPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] LoginPage ionViewDidLeave');
  }

  ngOnInit() {}

  goLogin() {
    if (!this.email.trim() || !this.password.trim()) {
      alert('Mohon isi email dan password Pelanggan!');
      return;
    }

    const payload = {
      email: this.email,
      password: this.password
    };

    console.log('Login Pelanggan payload:', payload);

    this.apiService.loginUser(payload).subscribe({
      next: (response: any) => {
        if (response && response.status === 'success') {
          localStorage.setItem('userId', response.data.user_id); 
          localStorage.setItem('datUsername', response.data.name || this.email);
          localStorage.setItem('userRole', 'user');
          
          alert('Login Pelanggan Berhasil!');
          
          // 🌟 JALUR TERATUR: Mengarah melewati /tabs agar sensor klik di beranda mencair!
          this.router.navigate(['/tabs/home']); 
        } else {
          alert(response?.message || 'Login Gagal!');
        }
      },
      error: (err: any) => {
        console.error('API Eror:', err);
        alert(err.error?.message || 'Gagal terhubung ke server.');
      }
    });
  }

  goRegister() {
    this.router.navigate(['/register-user']); 
  }
}