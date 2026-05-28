import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

// 🌟 PERBAIKAN 1: Import modul registrasi ikon dan kumpulan aset ikon tabs bawah
import { addIcons } from 'ionicons';
import { homeOutline, clipboardOutline, chatbubbleEllipsesOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule] 
})
export class TabsPage {
  
  // 🌟 PERBAIKAN 2: Tambahkan constructor untuk mendaftarkan ikon menu utama
  constructor() {
    addIcons({ homeOutline, clipboardOutline, chatbubbleEllipsesOutline });
  }

  ionViewWillEnter() {
    console.info('[USER] TabsPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.info('[USER] TabsPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.info('[USER] TabsPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.info('[USER] TabsPage ionViewDidLeave');
  }

}