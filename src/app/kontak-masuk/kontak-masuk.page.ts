import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-kontak-masuk',
  templateUrl: './kontak-masuk.page.html',
  styleUrls: ['./kontak-masuk.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class KontakMasukPage implements OnInit {

  constructor() { }

  ngOnInit() {
    console.log('Memuat Kontak Masuk Pelanggan...');
  }
}