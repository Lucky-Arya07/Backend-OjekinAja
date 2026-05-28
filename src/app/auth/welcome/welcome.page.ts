import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // 🌟 Sudah fix menggunakan @angular/common
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

// 🌟 PERBAIKAN UTAMA: Daftarkan SEMUA komponen UI yang tertulis di file HTML kamu
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonFooter,  // 👈 Ditambahkan
  IonButton,  // 👈 Ditambahkan
  IonIcon    // 👈 Ditambahkan
} from '@ionic/angular/standalone';

// 🌟 PERBAIKAN IKON: Import aset ikon panah untuk tombol Next
import { addIcons } from 'ionicons';
import { arrowForwardOutline } from 'ionicons/icons';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: true,
  // 🌟 JANGAN LUPA: Masukkan semua komponen tadi ke dalam array imports ini
  imports: [
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonContent, 
    IonFooter,  // 👈 Masukkan di sini
    IonButton,  // 👈 Masukkan di sini
    IonIcon,    // 👈 Masukkan di sini
    CommonModule, 
    FormsModule
  ]
})
export class WelcomePage implements OnInit {

  constructor(private router: Router) { 
    // Mendaftarkan ikon panah ke mesin Ionicons agar tidak Invalid URL
    addIcons({ arrowForwardOutline });
  }

  ionViewWillEnter() {
    console.info('[USER] WelcomePage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] WelcomePage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.info('[USER] WelcomePage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] WelcomePage ionViewDidLeave');
  }

  ngOnInit() { }

  // Fungsi navigasi tombol Next menuju halaman login pelanggan
  goLogin() {
    console.log('Membuka halaman login pelanggan...');
    this.router.navigate(['/login-user']); 
  }
}