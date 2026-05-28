import { Component, OnInit, OnDestroy } from '@angular/core';
import { ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController, AlertController, LoadingController } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http';

// Import ikon agar tombol navigasi panah kembali muncul
import { addIcons } from 'ionicons';
import { arrowBack } from 'ionicons/icons';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule]
})
export class ProfileDriverPage implements OnInit, OnDestroy, ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave {

  // Menyusun struktur data sesuai dengan $fillable di Laravel kamu
  driverProfile = {
    driver_nama: 'Memuat...',
    email: 'Memuat...',
    phone_number: 'Memuat...',
    saldo: 0,
    tipe_kendaraan: 'Memuat...',
    nomor_plat: 'Memuat...'
  };

  private baseUrl = 'http://localhost:8000/api';
  private driverId: string | null = null;

  constructor(
    private http: HttpClient,
    private navCtrl: NavController,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) { 
    // Daftarkan ikon panah back bawaan Ionic
    addIcons({ arrowBack });
  }

  ngOnInit() {
    console.log('ProfileDriverPage ngOnInit');
    // Ambil ID Driver yang tersimpan di browser saat login sukses
    this.driverId = localStorage.getItem('userId');
    
    if (this.driverId) {
      this.loadDriverProfileFromLaravel();
    } else {
      alert('Sesi habis atau tidak valid, silakan login kembali.');
      this.navCtrl.navigateRoot('/login-driver');
    }
  }

  ionViewWillEnter() {
    console.log('ProfileDriverPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.log('ProfileDriverPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.log('ProfileDriverPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.log('ProfileDriverPage ionViewDidLeave');
  }

  ngOnDestroy() {
    console.log('ProfileDriverPage ngOnDestroy');
  }

  // 📥 1. AMBIL DATA DRIVER DARI DATABASE LARAVEL
  loadDriverProfileFromLaravel() {
    this.http.get(`${this.baseUrl}/driver/${this.driverId}`).subscribe({
      next: (response: any) => {
        if (response && response.data) {
          this.driverProfile = {
            driver_nama: response.data.driver_nama,
            email: response.data.email,
            phone_number: response.data.phone_number || 'Belum diisi',
            saldo: response.data.saldo || 0,
            tipe_kendaraan: response.data.tipe_kendaraan || 'Belum diatur',
            nomor_plat: response.data.nomor_plat || 'Belum diatur'
          };
          // Perbarui nama di cache lokal agar sinkron dengan halaman Beranda
          localStorage.setItem('datUsername', response.data.driver_nama);
        }
      },
      error: (err) => {
        console.error('Gagal memuat profile dari database:', err);
        alert('Gagal mengambil data Mitra Driver dari server.');
      }
    });
  }

  // 📝 2. POP-UP EDIT DATA MITRA DRIVER
  async editProfilDriver() {
    const alertEdit = await this.alertCtrl.create({
      header: 'Edit Profil & Kendaraan',
      inputs: [
        {
          name: 'driver_nama',
          type: 'text',
          placeholder: 'Nama Lengkap Baru',
          value: this.driverProfile.driver_nama
        },
        {
          name: 'phone_number',
          type: 'tel',
          placeholder: 'Nomor Telepon Baru',
          value: this.driverProfile.phone_number
        },
        {
          name: 'nomor_plat',
          type: 'text',
          placeholder: 'Contoh: B 1234 ABC',
          value: this.driverProfile.nomor_plat
        }
      ],
      buttons: [
        { text: 'BATAL', role: 'cancel' },
        {
          text: 'SIMPAN',
          handler: (dataForm) => {
            this.kirimPerubahanKeLaravel(dataForm.driver_nama, dataForm.phone_number, dataForm.nomor_plat);
          }
        }
      ]
    });

    await alertEdit.present();
  }

  // 📤 3. UPDATE DATA PERUBAHAN KE DATABASE LARAVEL
  async kirimPerubahanKeLaravel(namaBaru: string, telpBaru: string, platBaru: string) {
    if (!namaBaru.trim() || !telpBaru.trim() || !platBaru.trim()) {
      alert('Semua data wajib diisi, tidak boleh kosong!');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Memproses pembaruan...' });
    await loading.present();

    const payload = {
      driver_id: this.driverId,
      driver_nama: namaBaru,
      phone_number: telpBaru,
      nomor_plat: platBaru.toUpperCase() // Otomatis jadikan huruf kapital untuk plat nomor
    };

    this.http.put(`${this.baseUrl}/driver/update`, payload).subscribe({
      next: (res: any) => {
        loading.dismiss();
        alert('Data profil Mitra berhasil diperbarui!');
        
        // Perbarui data lokal di halaman tanpa reload
        this.driverProfile.driver_nama = namaBaru;
        this.driverProfile.phone_number = telpBaru;
        this.driverProfile.nomor_plat = platBaru.toUpperCase();
        
        localStorage.setItem('datUsername', namaBaru);
      },
      error: (err) => {
        loading.dismiss();
        console.error(err);
        alert('Gagal memperbarui data kendaraan/profil ke database.');
      }
    });
  }

  // ⬅️ 4. NAVIGASI KEMBALI KE BERANDA KERJA DRIVER
  goToHomeDriver() {
    this.navCtrl.navigateRoot('/home-driver'); // Mengarah ke rute dashboard utama Driver kamu
  }

  // 🚪 5. LOGOUT (BERSIHKAN SESSION LOKAL)
  logout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('datUsername');
    localStorage.removeItem('userRole');
    localStorage.removeItem('authToken');

    alert('Sesi kerja diakhiri, Anda berhasil logout.');
    this.navCtrl.navigateRoot('/login-driver'); // Tendang kembali ke login khusus Driver
  }
}