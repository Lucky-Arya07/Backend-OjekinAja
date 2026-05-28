import { Component, OnInit, OnDestroy } from '@angular/core';
import { ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave } from '@ionic/angular';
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
export class RiwayatDriverPage implements OnInit, OnDestroy, ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave {
  statusFilter: string = 'perjalanan';

  constructor() {}

  ngOnInit() {
    console.log('RiwayatDriverPage ngOnInit');
  }

  ionViewWillEnter() {
    console.log('RiwayatDriverPage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.log('RiwayatDriverPage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.log('RiwayatDriverPage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.log('RiwayatDriverPage ionViewDidLeave');
  }

  ngOnDestroy() {
    console.log('RiwayatDriverPage ngOnDestroy');
  }
}