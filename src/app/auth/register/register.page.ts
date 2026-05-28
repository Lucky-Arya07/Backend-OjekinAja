import { Component, OnInit, OnDestroy } from '@angular/core';
import { ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http'; // Pastikan HttpClientModule masuk di imports jika mandiri
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, HttpClientModule]
})
export class RegisterDriverPage implements OnInit, OnDestroy, ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave {
  // Strukturnya disamakan persis dengan validator $request di Laravel AuthController
  registerData = {
    driver_nama: '',
    email: '',
    password: '',
    phone_number: '',
    tipe_kendaraan: 'GORIDE', // Nilai default awal
    nomor_plat: '',
    sim_number: '' // Data pelengkap lokal frontend kamu
  };

  photoPreview: string | ArrayBuffer | null = null;
  private baseUrl = 'http://localhost:8000/api'; 

  constructor(
    private http: HttpClient,
    private router: Router
  ) { }

  ngOnInit() {
    console.log('RegisterDriverPage ngOnInit');
  }

  ionViewWillEnter() {
    console.log('RegisterDriverPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.log('RegisterDriverPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.log('RegisterDriverPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.log('RegisterDriverPage ionViewDidLeave');
  }

  ngOnDestroy() {
    console.log('RegisterDriverPage ngOnDestroy');
  }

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

  toUpper(ev: any) {
    const val = ev.target.value;
    this.registerData.nomor_plat = val.toUpperCase();
  }

  finish() {
    // Validasi kelengkapan data di sisi klien
    if (!this.registerData.driver_nama || !this.registerData.email || !this.registerData.password || 
        !this.registerData.phone_number || !this.registerData.tipe_kendaraan || !this.registerData.nomor_plat) {
      alert('Seluruh data profil, kontak, dan berkas kendaraan wajib diisi!');
      return;
    }

    const targetUrl = `${this.baseUrl}/register/driver`;
    console.log('Mengirim data pendaftaran driver:', this.registerData);

    this.http.post(targetUrl, this.registerData).subscribe({
      next: (response: any) => {
        alert(response.message || 'Pendaftaran sebagai Mitra Driver sukses!');
        
        // Opsional: Simpan session ID driver jika diperlukan
        if (response.data && response.data.driver_id) {
          localStorage.setItem('userId', response.data.driver_id);
        }
        
        this.router.navigate(['/login-driver']); 
      },
      error: (err) => {
        console.error('Terjadi error:', err);
        // Menangkap error validasi dari Validator::make() Laravel (Status 400 atau 422)
        if (err.error && err.error.message) {
          alert('Gagal: ' + err.error.message);
        } else if (err.status === 422 && err.error?.errors) {
          const validationErrors = err.error.errors;
          const firstKey = Object.keys(validationErrors)[0];
          alert(validationErrors[firstKey][0]);
        } else {
          alert('Gagal terhubung ke server. Periksa jaringan API Anda.');
        }
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login-driver']); 
  }
}