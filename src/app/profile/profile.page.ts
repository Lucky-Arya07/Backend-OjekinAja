import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController, AlertController, LoadingController } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';

// Import pendaftar ikon agar tombol back panah muncul otomatis
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule]
})
export class ProfilePage implements OnInit {

  // Menyusun struktur data sesuai dengan $fillable User di Laravel kamu
  userProfile = {
    name: 'Memuat...',
    email: 'Memuat...',
    phone_number: 'Memuat...',
  };

  private baseUrl = 'http://localhost:8000/api';
  private userId: string | null = null;

  constructor(
    private router: Router,
    private http: HttpClient,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) { 
    // Daftarkan ikon panah kembali bawaan Ionic
    addIcons({ arrowBack });
  }

  ionViewWillEnter() {
    console.info('[USER] ProfilePage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] ProfilePage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.info('[USER] ProfilePage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] ProfilePage ionViewDidLeave');
  }

  ngOnInit() {
    // Ambil token ID user yang tersimpan di browser saat login sukses
    this.userId = localStorage.getItem('userId');
    
    if (this.userId) {
      this.loadUserProfileFromLaravel();
    } else {
      alert('Sesi habis, silakan login kembali.');
      this.navCtrl.navigateRoot('/login-user');
    }
  }

  // 📥 1. AMBIL DATA USER DARI DATABASE LARAVEL
  loadUserProfileFromLaravel() {
    this.http.get(`${this.baseUrl}/user/${this.userId}`).subscribe({
      next: (response: any) => {
        if (response && response.data) {
          this.userProfile = {
            name: response.data.name,
            email: response.data.email,
            phone_number: response.data.phone_number || response.data.phone || 'Belum diisi'
          };
          // Perbarui nama di cache lokal jika berubah agar sinkron dengan beranda
          localStorage.setItem('datUsername', response.data.name);
        }
      },
      error: (err) => {
        console.error('Gagal mengambil data profil dari database:', err);
        alert('Gagal memuat informasi akun dari server.');
      }
    });
  }

  // 📝 2. POP-UP EDIT PROFIL (INPUT DATA BARU)
  async editProfil() {
    const alertEdit = await this.alertCtrl.create({
      header: 'Edit Profil Akun',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Nama Lengkap Baru',
          value: this.userProfile.name
        },
        {
          name: 'phone_number',
          type: 'tel',
          placeholder: 'Nomor Telepon Baru',
          value: this.userProfile.phone_number
        }
      ],
      buttons: [
        { text: 'BATAL', role: 'cancel' },
        {
          text: 'SIMPAN',
          handler: (dataForm) => {
            this.kirimPerubahanKeLaravel(dataForm.name, dataForm.phone_number);
          }
        }
      ]
    });

    await alertEdit.present();
  }

  // 📤 3. TEMBAK DATA EDIT PROFIL KE DATABASE LARAVEL
  async kirimPerubahanKeLaravel(namaBaru: string, telpBaru: string) {
    if (!namaBaru.trim() || !telpBaru.trim()) {
      alert('Data tidak boleh kosong!');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Menyimpan perubahan...' });
    await loading.present();

    const payload = {
      user_id: this.userId,
      name: namaBaru,
      phone_number: telpBaru
    };

    this.http.put(`${this.baseUrl}/user/update`, payload).subscribe({
      next: (res: any) => {
        loading.dismiss();
        alert('Profil berhasil diperbarui!');
        
        // Reload data lokal halaman tanpa refresh browser
        this.userProfile.name = namaBaru;
        this.userProfile.phone_number = telpBaru;
        localStorage.setItem('datUsername', namaBaru);
      },
      error: (err) => {
        loading.dismiss();
        console.error(err);
        alert('Gagal menyimpan perubahan ke database.');
      }
    });
  }

  // ⬅️ 4. NAVIGASI BACK KE HOME USER
  goToHome() {
    this.navCtrl.navigateRoot('/tabs/home'); // Menuju ke rute beranda utama user kamu
  }

  // 🚪 5. LOGOUT DAN HAPUS SESSION LOKAL
  logout() {
    // Hapus seluruh session kunci di local storage aplikasi
    localStorage.removeItem('userId');
    localStorage.removeItem('datUsername');
    localStorage.removeItem('userRole');
    localStorage.removeItem('authToken');

    alert('Anda telah keluar dari aplikasi.');
    this.navCtrl.navigateRoot('/login-user'); // Mengarahkan kembali ke halaman login awal user
  }
}