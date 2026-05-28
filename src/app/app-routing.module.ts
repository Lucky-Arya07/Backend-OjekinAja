import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full'
  },
  {
    path: 'welcome',
    loadChildren: () => import('./auth/welcome/welcome.module').then( m => m.WelcomePageModule)
  },
 
  // ==========================================
  // JALUR RUTE UNTUK USER / PELANGGAN
  // ==========================================
  {
    path: 'login-Driver', // Menggunakan login-user agar unik
    loadChildren: () => import('./auth/login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'register-Driver', // Menggunakan register-user agar unik
    loadChildren: () => import('./auth/register/register.module').then( m => m.RegisterPageModule)
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then(m => m.HomeDriverPage)
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: 'profile',
    loadChildren: () => import('./profile/profile.module').then( m => m.ProfilePageModule)
  },

  // ==========================================
  // JALUR RUTE UNTUK MITRA DRIVER (YANG BARU DITAMBAHKAN)
  // ==========================================
  {
    path: 'login-driver',
    // Mengarah ke folder komponen halaman login driver kamu
    loadComponent: () => import('./auth/login/login.page').then(m => m.LoginDriverPage)
  },
  {
    path: 'register-driver',
    // Mengarah ke folder komponen halaman register driver kamu
    loadComponent: () => import('./auth/register/register.page').then(m => m.RegisterDriverPage)
  },
  {
    path: 'home-driver',
    // Mengarah ke folder dashboard kerja driver utama yang menerima orderan Pusher
    loadComponent: () => import('./home/home.page').then(m => m.HomeDriverPage)
  },

  // ==========================================
  // JALUR RUTE UNTUK ADMIN
  // ==========================================
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }