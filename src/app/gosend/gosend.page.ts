import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, NavController } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router'; 
import * as L from 'leaflet';
import Pusher from 'pusher-js';

declare var snap: any;

@Component({
  selector: 'app-gosend',
  templateUrl: './gosend.page.html',
  styleUrls: ['./gosend.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule]
})
export class GosendPage implements OnInit, OnDestroy {
  map!: L.Map;
  loadingOrder: boolean = false;

  latitude: number = -6.9175; 
  longitude: number = 107.6191;
  alamatTeksJemput: string = 'Alamat Pengirim Paket';
  
  // 🌟 TAMBAHAN VARIABEL MODEL UNTUK DATA BARANG GOSEND
  alamatTeksAntar: string = '';
  recipientName: string = '';
  recipientPhone: string = '';
  packageType: string = '';
  packageWeight: number = 1;

  private pusherClient: any;
  private userChannel: any;
  private backendUrl = 'http://localhost:8000/api'; // Sesuaikan port laragon kamu
  private userId: string = '10';

  constructor(
    private http: HttpClient,
    private alertCtrl: AlertController,
    private navCtrl: NavController,
    private route: ActivatedRoute 
  ) { }

  ionViewWillEnter() {
    console.info('[USER] GosendPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] GosendPage ionViewDidEnter');
    this.initMap();
  }

  ionViewWillLeave() {
    console.info('[USER] GosendPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] GosendPage ionViewDidLeave');
  }

  ngOnInit() {
    this.userId = localStorage.getItem('userId') || '10';

    this.route.queryParams.subscribe(params => {
      if (params['jemput'] && params['jemput'].trim() !== '') {
        const mentah = params['jemput'];
        this.alamatTeksJemput = mentah; 

        if (mentah.includes(',')) {
          const part = mentah.split(',');
          this.latitude = parseFloat(part[0]);
          this.longitude = parseFloat(part[1]);
        }
      }
    });
  }

  ngOnDestroy() {
    this.disconnectWebSocket();
  }

  initMap() {
    if (this.map) {
      this.map.remove();
    }

    this.map = L.map('mapSendId').setView([this.latitude, this.longitude], 15);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 200);

    const customGoSendIcon = L.divIcon({
      className: 'custom-gosend-marker',
      html: `
        <div style="
          position: relative;
          width: 36px;
          height: 36px;
          background: #ffffff;
          border-radius: 50%;
          box-shadow: 0 4px 10px rgba(0,0,0,0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #eb445a;"> 
            <div style="width: 14px; height: 14px; background: #eb445a; border-radius: 50%;"></div>
            <div style="
              position: absolute;
              bottom: -6px;
              left: 11px;
              width: 0;
              height: 0;
              border-left: 5px solid transparent;
              border-right: 5px solid transparent;
              border-top: 7px solid #eb445a;">
            </div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 42], 
      popupAnchor: [0, -40]
    });

    L.marker([this.latitude, this.longitude], { icon: customGoSendIcon })
      .addTo(this.map)
      .bindPopup('<b style="font-family: sans-serif;">Lokasi Pengambilan Paket GoSend</b>')
      .openPopup();
  }

  payWithMidtrans() {
    // 🌟 VALIDASI FRONTEND AGAR INPUT TIDAK KOSONG
    if (!this.alamatTeksAntar || !this.recipientName || !this.recipientPhone || !this.packageType) {
      alert('Mohon lengkapi semua data pengiriman barang!');
      return;
    }

    // 🌟 PERBAIKAN PAYLOAD: Menambahkan field khusus GoSend sesuai aturan validasi di Laravel
    const orderData = {
      user_id: this.userId,
      layanan: 'gosend', // Huruf kecil murni agar lolos validasi 'in:goride,gocar,gosend'
      titik_jemput: this.alamatTeksJemput,
      titik_antar: this.alamatTeksAntar,
      tarif: 35000, 
      nama_user: localStorage.getItem('datUsername') || 'Pelanggan GoSend',
      
      // Mengirim field baru
      recipient_name: this.recipientName,
      recipient_phone: this.recipientPhone,
      package_type: this.packageType,
      package_weight: this.packageWeight
    };

    console.log('Mengirim payload valid GoSend ke Laravel...', orderData);
    this.loadingOrder = true;

    // Arahkan ke endpoint rute pemesanan terpadu kamu (ganti URL jika rute Laravelmu berbeda)
    this.http.post<any>(`${this.backendUrl}/pembayaran`, orderData).subscribe({
      next: (response) => {
        this.loadingOrder = false;
        console.log('Respon Laravel:', response);
        if (response.status === 'success' && response.snap_token) {
          
          // Membuka Popup Midtrans Snap
          snap.pay(response.snap_token, {
            onSuccess: (result: any) => {
              console.log('Midtrans Lunas, meneruskan ID order ke radar:', response.order_id);
              this.prosesPencarianDriverRealtime(response.order_id);
            },
            onError: () => alert('Pembayaran GoSend Gagal!'),
            onClose: () => alert('Proses payment ditutup.')
          });

        } else {
          alert('Gagal mengambil data autentikasi tagihan.');
        }
      },
      error: (err) => {
        this.loadingOrder = false;
        console.error('Detail Error Backend:', err);
        alert('Gagal membuat tagihan pembayaran. Pastikan data form sudah terisi.');
      }
    });
  }

  prosesPencarianDriverRealtime(orderId: string) {
    this.loadingOrder = true;
    this.connectWebSocket();

    const orderPayload = {
      order_id: orderId,
      user_id: this.userId,
      layanan: 'gosend', // Ubah jadi huruf kecil murni
      titik_jemput: this.alamatTeksJemput, 
      titik_antar: this.alamatTeksAntar,
      latitude_jemput: this.latitude,
      longitude_jemput: this.longitude,
      tarif: 35000
    };

    this.http.post(`${this.backendUrl}/order/request`, orderPayload).subscribe({
      next: (res: any) => console.log('Sinyal GoSend disiarkan ke radar driver via Pusher.'),
      error: (err) => {
        this.loadingOrder = false;
        this.disconnectWebSocket();
        console.error(err);
        alert('Gagal menyambungkan ke radar driver.');
      }
    });
  }

  connectWebSocket() {
    this.pusherClient = new Pusher('f1c2b80d24d78d21d3fe', { cluster: 'ap1', forceTLS: true });
    this.userChannel = this.pusherClient.subscribe('user-channel.' + this.userId);
    
    this.userChannel.bind('order.respon', (data: any) => {
      this.loadingOrder = false;
      this.disconnectWebSocket();

      // Menyesuaikan jika status kiriman dari Pusher menggunakan kapital atau huruf kecil
      if (data.status === 'TERIMA' || data.status === 'diterima') {
        this.alertKurirDitemukan(data.nama_driver || data.driver_nama);
      } else {
        alert('Kurir menolak mengambil paket.');
      }
    });
  }

  disconnectWebSocket() {
    if (this.userChannel) {
      this.userChannel.unbind_all();
      this.pusherClient.unsubscribe('user-channel.' + this.userId);
    }
  }

  async alertKurirDitemukan(namaDriver: string) {
    const alert = await this.alertCtrl.create({
      header: 'Kurir Ditemukan!',
      message: `Kurir <strong>${namaDriver}</strong> telah menerima pesanan GoSend Anda.`,
      buttons: ['OK']
    });
    
    await alert.present();
    
    alert.onDidDismiss().then(() => {
      this.navCtrl.navigateRoot('/tabs/home-user'); 
    });
  } 
}