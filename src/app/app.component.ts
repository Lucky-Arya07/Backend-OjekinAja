import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone'; // 1. Import komponen standalone Ionic

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true, // Jika komponen ini standalone
  imports: [IonApp, IonRouterOutlet], // 2. Daftarkan di sini agar tag <ion-app> dikenali
})
export class AppComponent {
  constructor() {}
}
