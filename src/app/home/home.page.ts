import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, NavController } from '@ionic/angular';
import { ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http'; 
import Pusher from 'pusher-js';

// 🌟 LANGKAH 1: Import modul pendaftar ikon beserta ikon spesifik yang dibutuhkan
import { addIcons } from 'ionicons';
import { personCircle, walletOutline, ellipse } from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, HttpClientModule]
})
export class HomeDriverPage implements OnInit, OnDestroy, ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave {
  namaDriver: string = 'Mitra Driver';
  isOnline: boolean = false;
  saldo: number = 150000;
  
  private pusherClient: any;
  private driverChannel: any;
  private baseUrl = 'http://localhost:8000/api'; 
  private driverId: string = '2'; 

  constructor(
    private http: HttpClient,
    private alertCtrl: AlertController,
    private navCtrl: NavController
  ) { 
    // 🌟 LANGKAH 2: Daftarkan kumpulan objek ikon di dalam constructor
    addIcons({ personCircle, walletOutline, ellipse });
  }

  ngOnInit() {
    console.log('HomeDriverPage ngOnInit');
    this.namaDriver = localStorage.getItem('datUsername') || 'Mitra Driver';
    this.driverId = localStorage.getItem('userId') || '2'; 
  }

  ionViewWillEnter() {
    console.log('HomeDriverPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.log('HomeDriverPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.log('HomeDriverPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.log('HomeDriverPage ionViewDidLeave');
  }

  ngOnDestroy() {
    console.log('HomeDriverPage ngOnDestroy');
    this.disconnectWebSocket();
  }

  goToProfile() { 
    this.navCtrl.navigateForward('/profile'); 
  }

  toggleStatus() {
    this.isOnline = !this.isOnline;
    if (this.isOnline) {
      this.connectWebSocket();
    } else {
      this.disconnectWebSocket();
    }
  }

  // 🚀 SAMBUNGKAN KE LARAVEL VIA PUSHER
  connectWebSocket() {
    this.pusherClient = new Pusher('KODE_KEY_PUSHER_KAMU_DI_SINI', { 
      cluster: 'mt1', 
      forceTLS: true
    });

    this.driverChannel = this.pusherClient.subscribe('driver-channel.' + this.driverId);

    this.driverChannel.bind('order.masuk', (data: any) => {
      console.log('Pesanan masuk dari Laravel:', data);
      this.tampilkanNotifikasiOrderan(data);
    });
  }

  disconnectWebSocket() {
    if (this.driverChannel) {
      this.driverChannel.unbind_all();
      this.pusherClient.unsubscribe('driver-channel.' + this.driverId);
    }
  }

  async tampilkanNotifikasiOrderan(order: any) {
    let headerText = '🔴 ORDERAN BARU!';
    if (order.layanan === 'GOCAR') headerText = '🚗 GOCAR MASUK!';
    if (order.layanan === 'GORIDE') headerText = '🏍️ GORIDE MASUK!';
    if (order.layanan === 'GOSEND') headerText = '✈️ GOSEND MASUK!';

    const orderAlert = await this.alertCtrl.create({
      header: headerText,
      subHeader: order.order_id,
      message: `
        <strong>Dari/Penjemputan:</strong> ${order.titik_jemput} <br>
        <strong>Ke/Tujuan:</strong> ${order.titik_antar} <br>
        <strong>Tarif Net:</strong> Rp ${parseInt(order.tarif).toLocaleString('id-ID')}
      `,
      buttons: [
        {
          text: 'TOLAK',
          role: 'cancel',
          handler: () => {
            this.kirimResponKeLaravel(order.user_id, 'TOLAK');
          }
        },
        {
          text: 'TERIMA',
          handler: () => {
            this.kirimResponKeLaravel(order.user_id, 'TERIMA');
          }
        }
      ],
      backdropDismiss: false 
    });

    await orderAlert.present();
  }

  kirimResponKeLaravel(userId: string, statusRespon: 'TERIMA' | 'TOLAK') {
    const payload = {
      user_id: userId,
      driver_id: this.driverId,
      driver_nama: this.namaDriver,
      status: statusRespon
    };

    this.http.post(`${this.baseUrl}/order/respond`, payload).subscribe({
      next: (res: any) => {
        if (statusRespon === 'TERIMA') {
          alert('Selamat bekerja! Silakan jemput pelanggan Anda.');
        } else {
          console.log('Orderan berhasil ditolak.');
        }
      },
      error: (err) => console.error('Gagal mengirim respon balik ke server:', err)
    });
  }
  }
