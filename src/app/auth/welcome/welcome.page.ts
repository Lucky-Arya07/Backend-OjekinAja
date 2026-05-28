import { Component, OnInit, OnDestroy } from '@angular/core';
import { ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class WelcomePage implements OnInit, OnDestroy, ViewWillEnter, ViewDidEnter, ViewWillLeave, ViewDidLeave {

  constructor(private router: Router) { }

  ngOnInit() {
    console.log('WelcomePage ngOnInit');
  }

  ionViewWillEnter() {
    console.log('WelcomePage ionViewWillEnter');
  }

  ionViewDidEnter() {
    console.log('WelcomePage ionViewDidEnter');
  }

  ionViewWillLeave() {
    console.log('WelcomePage ionViewWillLeave');
  }

  ionViewDidLeave() {
    console.log('WelcomePage ionViewDidLeave');
  }

  ngOnDestroy() {
    console.log('WelcomePage ngOnDestroy');
  }

  goLogin() {
    this.router.navigate(['/login-Driver']);
  }
}