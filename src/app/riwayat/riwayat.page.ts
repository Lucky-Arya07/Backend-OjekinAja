import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-riwayat',
  templateUrl: './riwayat.page.html',
  styleUrls: ['./riwayat.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class RiwayatUserPage implements OnInit {
  statusFilter: string = 'perjalanan';

  constructor() {}

  ionViewWillEnter() {
    console.info('[USER] RiwayatPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] RiwayatPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.info('[USER] RiwayatPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] RiwayatPage ionViewDidLeave');
  }

  ngOnInit() {
    console.log('Memuat data riwayat transaksi Pelanggan...');
  }
}