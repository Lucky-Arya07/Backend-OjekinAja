import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, HttpClientModule]
})
export class RegisterUserPage implements OnInit {
  registerData = {
    name: '',
    email: '',
    password: '',
    phone_number: '' // Ditambahkan agar lolos validasi database tabel users
  };

  photoPreview: string | ArrayBuffer | null = null;
  private baseUrl = 'http://localhost:8000/api'; 

  constructor(
    private http: HttpClient,
    private router: Router
  ) { }

  ionViewWillEnter() {
    console.info('[USER] RegisterPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] RegisterPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.info('[USER] RegisterPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] RegisterPage ionViewDidLeave');
  }

  ngOnInit() { }

  onProfileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.photoPreview = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

finish() {
  if (!this.registerData.name || !this.registerData.email || !this.registerData.phone_number || !this.registerData.password) {
    alert('Mohon lengkapi semua data pendaftaran termasuk nomor telepon!');
    return;
  }

    // Diubah ke /register/user agar pas dengan Route::post('/register/user', ...) di Laravel
    const targetUrl = `${this.baseUrl}/register/user`;
    console.log('Mengirim data pendaftaran pelanggan:', this.registerData);

    this.http.post(targetUrl, this.registerData).subscribe({
      next: (response: any) => {
        alert(response.message || 'Pendaftaran pelanggan berhasil!');
        
        if (response.data && response.data.user_id) {
          localStorage.setItem('userId', response.data.user_id); 
        }

        this.router.navigate(['/login-user']); 
      },
      error: (err) => {
        console.error('Terjadi error:', err);
        if (err.error && err.error.message) {
          alert('Gagal: ' + err.error.message);
        } else if (err.status === 422 && err.error?.errors) {
          const validationErrors = err.error.errors;
          const firstKey = Object.keys(validationErrors)[0];
          alert(validationErrors[firstKey][0]);
        } else {
          alert('Gagal terhubung ke server. Pastikan API Laravel berjalan.');
        }
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login-user']); 
  }
}