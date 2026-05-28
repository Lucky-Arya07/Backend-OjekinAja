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
  // JALUR RUTE AUTH (PELANGGAN & DRIVER)
  // ==========================================
  {
    path: 'login-user', 
    loadChildren: () => import('./auth/login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'register-user', 
    loadChildren: () => import('./auth/register/register.module').then( m => m.RegisterPageModule)
  },
  {
    path: 'login-driver', 
    loadComponent: () => import('./auth/login/login.page').then(m => m.LoginUserPage) 
  },
  {
    path: 'register-driver', 
    loadComponent: () => import('./auth/register/register.page').then(m => m.RegisterUserPage)
  },

  // ==========================================
  // CONTAINER UTAMA (TABS NAVIGATION)
  // ==========================================
  {
    path: 'tabs', 
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },

  // ==========================================
  // JALUR INDEPENDEN LAYAR PENUH (FULL SCREEN)
  // ==========================================
  {
    path: 'profile',
    loadComponent: () => import('./profile/profile.page').then(m => m.ProfilePage)
    // 👆 Catatan: Diubah ke loadComponent karena profile Anda sudah Standalone Component
  },
  {
    path: 'goride',
    loadComponent: () => import('./goride/goride.page').then(m => m.GoridePage)
  },
  {
    path: 'gocar',
    loadComponent: () => import('./gocar/gocar.page').then(m => m.GocarPage)
  },
  {
    path: 'gosend',
    loadComponent: () => import('./gosend/gosend.page').then(m => m.GosendPage)
  },
  // Catch-all: Jika mengetik rute ngawur, otomatis dilempar kembali ke welcome screen
  {
    path: '**',
    redirectTo: 'welcome'
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }