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
  selector: 'app-gocar',
  templateUrl: './gocar.page.html',
  styleUrls: ['./gocar.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule]
})
export class GocarPage implements OnInit, OnDestroy {
  map!: L.Map;
  loadingOrder: boolean = false;

  latitude: number = -6.2088; 
  longitude: number = 106.8456;
  alamatTeksJemput: string = 'Lokasi Koordinat Peta GoCar';

  private pusherClient: any;
  private userChannel: any;
  private backendUrl = 'http://localhost:8000/api';
  private userId: string = '10';

  constructor(
    private http: HttpClient,
    private alertCtrl: AlertController,
    private navCtrl: NavController,
    private route: ActivatedRoute 
  ) { }

  ionViewWillEnter() {
    console.info('[USER] GocarPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] GocarPage ionViewDidEnter');
    this.initMap();
  }

  ionViewWillLeave() {
    console.info('[USER] GocarPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] GocarPage ionViewDidLeave');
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

    this.map = L.map('mapCarId').setView([this.latitude, this.longitude], 15);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 200);

    const customGoCarIcon = L.divIcon({
      className: 'custom-gocar-marker',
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
          border: 2px solid #3880ff;"> 
            <div style="width: 14px; height: 14px; background: #3880ff; border-radius: 50%;"></div>
            <div style="
              position: absolute;
              bottom: -6px;
              left: 11px;
              width: 0;
              height: 0;
              border-left: 5px solid transparent;
              border-right: 5px solid transparent;
              border-top: 7px solid #3880ff;">
            </div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 42],
      popupAnchor: [0, -40]
    });

    L.marker([this.latitude, this.longitude], { icon: customGoCarIcon })
      .addTo(this.map)
      .bindPopup('<b style="font-family: sans-serif;">Lokasi Jemput GoCar Anda</b>')
      .openPopup();
  }

  payWithMidtrans() {
    // Menyusun payload data lengkap agar lolos validasi Laravel
    const orderData = {
      user_id: this.userId,
      layanan: 'GoCar',
      titik_jemput: this.alamatTeksJemput,
      titik_antar: 'Tujuan Alamat GoCar',
      tarif: 30000, 
      nama_user: localStorage.getItem('datUsername') || 'Pelanggan GoCar'
    };

    console.log('Mengirim data valid GoCar ke Laravel...', orderData);

    this.http.post<any>(`${this.backendUrl}/pembayaran`, orderData).subscribe({
      next: (response) => {
        console.log('Respon Laravel:', response);
        if (response.status === 'success' && response.snap_token) {
          
          // Membuka Snap Popup menggunakan snap_token dari Laravel
          snap.pay(response.snap_token, {
            onSuccess: (result: any) => {
              console.log('Midtrans Lunas, mengirim ID order ke radar:', response.order_id);
              
              // Meneruskan order_id dari Midtrans untuk tahap pencarian driver
              this.prosesPencarianDriverRealtime(response.order_id);
            },
            onError: () => alert('Pembayaran GoCar Gagal!'),
            onClose: () => alert('Proses payment ditutup.')
          });

        } else {
          // 🌟 PERBAIKAN UTAMA: Alert sekarang menampilkan pesan asli error validasi Midtrans dari Laravel
          alert('Gagal Sinkronisasi GoCar: ' + (response.message || 'Format respons salah.'));
        }
      },
      error: (err) => {
        console.error('Detail Error 422:', err);
        alert('Gagal membuat tagihan pembayaran. Pastikan parameter lengkap!');
      }
    });
  }

  // Menerinkan parameter orderId dari token transaksi Midtrans
  prosesPencarianDriverRealtime(orderId: string) {
    this.loadingOrder = true;
    this.connectWebSocket();

    // Mengirim koordinat GPS agar dibaca rumus Haversine backend
    const orderPayload = {
      order_id: orderId,
      user_id: this.userId,
      layanan: 'GoCar',
      titik_jemput: this.alamatTeksJemput, 
      titik_antar: 'Tujuan Alamat GoCar',
      latitude_jemput: this.latitude,
      longitude_jemput: this.longitude,
      tarif: 30000
    };

    this.http.post(`${this.backendUrl}/order/request`, orderPayload).subscribe({
      next: (res: any) => console.log('Sinyal GoCar disiarkan ke backend.'),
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

      if (data.status === 'TERIMA') {
        this.alertDriverDitemukan(data.driver_nama);
      } else {
        alert('Driver GoCar sedang sibuk.');
      }
    });
  }

  disconnectWebSocket() {
    if (this.userChannel) {
      this.userChannel.unbind_all();
      this.pusherClient.unsubscribe('user-channel.' + this.userId);
    }
  }

  async alertDriverDitemukan(namaDriver: string) {
    const alert = await this.alertCtrl.create({
      header: 'Mobil Sedang Menuju Lokasi!',
      message: `Driver GoCar <strong>${namaDriver}</strong> telah menerima pesanan Anda dan siap menjemput.`,
      buttons: ['OK']
    });
    
    await alert.present();
    
    alert.onDidDismiss().then(() => {
      this.navCtrl.navigateRoot('/tabs/home-user'); 
    });
  } // 🌟 Menutup fungsi alertDriverDitemukan
} // 🌟 Menutup export class GocarPage