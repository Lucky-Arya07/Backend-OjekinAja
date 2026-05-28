import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; 
import { IonicModule, LoadingController } from '@ionic/angular';

// 🌟 PERBAIKAN 1: Import fungsionalitas registrasi ikon dan aset ikon profil
import { addIcons } from 'ionicons';
import { personCircleOutline, locationOutline, locateOutline } from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonicModule, 
    CommonModule, 
    FormsModule, 
    RouterModule
  ] 
})
export class HomePage implements OnInit {
  namaUser: string = 'Pengguna';
  userRole: string = 'user'; 
  alamatJemput: string = ''; 

  constructor(
    private router: Router,
    private loadingCtrl: LoadingController 
  ) {
    // 🌟 PERBAIKAN 2: Daftarkan ikon di constructor agar dikenali oleh home.page.html
    addIcons({ personCircleOutline, locationOutline, locateOutline });
  }

  ionViewWillEnter() {
    console.info('[USER] HomePage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] HomePage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.info('[USER] HomePage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] HomePage ionViewDidLeave');
  }

  ngOnInit() {
    const savedName = localStorage.getItem('datUsername');
    if (savedName) {
      this.namaUser = savedName;
    }

    const savedRole = localStorage.getItem('userRole');
    if (savedRole) {
      this.userRole = savedRole;
    }

    console.log('User yang login:', this.namaUser, '| Role:', this.userRole);
  }

  async dapatkanLokasiGPS() {
    const loading = await this.loadingCtrl.create({
      message: 'Mencari koordinat GPS...',
      duration: 3000
    });
    await loading.present();

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          loading.dismiss();
          this.alamatJemput = `${position.coords.latitude}, ${position.coords.longitude}`;
          alert('Locations GPS berhasil dikunci!');
        },
        () => {
          loading.dismiss();
          alert('Gagal mendeteksi GPS. Aktifkan izin lokasi.');
        }
      );
    } else {
      loading.dismiss();
      alert('GPS tidak didukung perangkat ini.');
    }
  }

  goToPage(path: string) {
    this.router.navigate([path]);
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }
}