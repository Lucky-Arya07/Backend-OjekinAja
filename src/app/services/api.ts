import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; // Import HttpClient
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  // Menggunakan localhost agar konsisten dengan setingan server lokal Laravel kamu
  private baseUrl = 'http://localhost:8000/api'; 

  constructor(private http: HttpClient) { }

  // 📱 1. FUNGSI LOGIN UNTUK USER / PELANGGAN
  // Diarahkan ke Route::post('/login/user', ...) di Laravel
  loginUser(dataLogin: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login/user`, dataLogin);
  }

  // 🚗 2. FUNGSI LOGIN UNTUK MITRA DRIVER
  // Diarahkan ke Route::post('/login/driver', ...) di Laravel
  loginDriver(dataLogin: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login/driver`, dataLogin);
  }

  // 📋 3. FUNGSI GET (Contoh bawaan kamu: Mengambil daftar pesanan/orderan)
  getOrders(): Observable<any> {
    return this.http.get(`${this.baseUrl}/orders`);
  }
}