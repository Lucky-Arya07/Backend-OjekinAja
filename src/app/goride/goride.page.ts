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
  selector: 'app-goride',
  templateUrl: './goride.page.html',
  styleUrls: ['./goride.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HttpClientModule]
})
export class GoridePage implements OnInit, OnDestroy {
  map!: L.Map;
  loadingOrder: boolean = false;
  
  latitude: number = -6.2088; 
  longitude: number = 106.8456;
  alamatTeksJemput: string = 'Lokasi Koordinat Peta GoRide';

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
    console.info('[USER] GoridePage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] GoridePage ionViewDidEnter');
    this.initMap();
  }

  ionViewWillLeave() {
    console.info('[USER] GoridePage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] GoridePage ionViewDidLeave');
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

    this.map = L.map('mapRideId').setView([this.latitude, this.longitude], 15);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 200);

    const customGoRideIcon = L.divIcon({
      className: 'custom-goride-marker',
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
          border: 2px solid #2dd36f;"> 
            <div style="width: 14px; height: 14px; background: #2dd36f; border-radius: 50%;"></div>
            <div style="
              position: absolute;
              bottom: -6px;
              left: 11px;
              width: 0;
              height: 0;
              border-left: 5px solid transparent;
              border-right: 5px solid transparent;
              border-top: 7px solid #2dd36f;">
            </div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 42], 
      popupAnchor: [0, -40]
    });

    L.marker([this.latitude, this.longitude], { icon: customGoRideIcon })
      .addTo(this.map)
      .bindPopup('<b style="font-family: sans-serif;">Lokasi Jemput GoRide Anda</b>')
      .openPopup();
  }

  payWithMidtrans() {
    // 🌟 PERBAIKAN UTAMA: Mengisi semua data yang diwajibkan oleh validasi Laravel OrderController
    const orderData = {
      user_id: this.userId,
      layanan: 'GoRide',
      titik_jemput: this.alamatTeksJemput,
      titik_antar: 'Tujuan Peta GoRide',
      tarif: 15000,
      nama_user: localStorage.getItem('datUsername') || 'Pelanggan GoRide'
    };

    console.log('Mengirim payload valid ke Laravel...', orderData);

    this.http.post<any>(`${this.backendUrl}/pembayaran`, orderData).subscribe({
      next: (response) => {
        console.log('Respon Laravel:', response);
        if (response.status === 'success' && response.snap_token) {
          
          // Panggil popup Midtrans Snap
          snap.pay(response.snap_token, {
            onSuccess: (result: any) => {
              console.log('Midtrans Lunas, meneruskan ID order ke radar driver:', response.order_id);
              
              // 🌟 Mengirim order_id asli dari Midtrans agar disinkronkan ke pencarian driver
              this.prosesPencarianDriverRealtime(response.order_id);
            },
            onError: () => { alert('Pembayaran Gagal!'); },
            onClose: () => { alert('Pembayaran Dibatalkan.'); }
          });

        } else {
          alert('Gagal sinkronisasi pembayaran dengan server Laravel.');
        }
      },
      error: (err) => {
        console.error('Detail Error 422:', err);
        alert('Gagal membuat tagihan pembayaran. Cek log konsol browser.');
      }
    });
  }

  // 🌟 PERBAIKAN: Menambahkan parameter orderId dari token Midtrans
  prosesPencarianDriverRealtime(orderId: string) {
    this.loadingOrder = true;
    this.connectWebSocket();

    // Mengirim data koordinat lengkap untuk kebutuhan algoritma Haversine di backend
    const orderPayload = {
      order_id: orderId,
      user_id: this.userId,
      layanan: 'GoRide',
      titik_jemput: this.alamatTeksJemput, 
      titik_antar: 'Tujuan Peta GoRide',
      latitude_jemput: this.latitude,
      longitude_jemput: this.longitude,
      tarif: 15000
    };

    // Dikirim ke endpoint '/order/request' sesuai konfigurasi routes/api.php baru
    this.http.post(`${this.backendUrl}/order/request`, orderPayload).subscribe({
      next: (res: any) => console.log('Sinyal order GoRide dikirim ke radar driver.'),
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
        alert('Driver menolak atau sibuk.');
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
    const alertBox = await this.alertCtrl.create({
      header: '🏍️ MOTOR KAN MENUJU LOKASI!',
      message: `Driver GoRide <strong>${namaDriver}</strong> menerima pesanan Anda.`,
      buttons: ['OK']
    });
    
    await alertBox.present();
    
    alertBox.onDidDismiss().then(() => {
      this.navCtrl.navigateRoot('/tabs/home-user'); 
    });
  }
}