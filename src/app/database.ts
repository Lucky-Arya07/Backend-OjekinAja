import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id?: string;
  username: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}

export interface Order {
  id?: string;
  userId: string;
  service: string;
  destination: string;
  status: string;
  date?: Date;
  amount?: number;
}

export interface Driver {
  id?: string;
  name: string;
  rating: number;
  vehicle: string;
  phone?: string;
  userId: string;
}

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private usersSubject = new BehaviorSubject<User[]>([]);
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  private driversSubject = new BehaviorSubject<Driver[]>([]);
  private currentUserSubject = new BehaviorSubject<User | null>(null);

  users$ = this.usersSubject.asObservable();
  orders$ = this.ordersSubject.asObservable();
  drivers$ = this.driversSubject.asObservable();
  currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.initializeData();
  }

  // Initialize sample data
  private initializeData() {
    const sampleUsers: User[] = [
      {
        id: '1',
        username: 'testuser',
        email: 'user@example.com',
        password: 'testpass',
        phone: '08123456789',
        address: 'Jakarta, Indonesia'
      },
      {
        id: '2',
        username: 'john',
        email: 'john@example.com',
        password: 'john123',
        phone: '08987654321',
        address: 'Bandung, Indonesia'
      }
    ];

    const sampleDrivers: Driver[] = [
      {
        id: '1',
        name: 'Budi',
        rating: 4.8,
        vehicle: 'Toyota Avanza',
        phone: '08111111111',
        userId: '1'
      },
      {
        id: '2',
        name: 'Ahmad',
        rating: 4.5,
        vehicle: 'Honda Jazz',
        phone: '08222222222',
        userId: '2'
      }
    ];

    this.usersSubject.next(sampleUsers);
    this.driversSubject.next(sampleDrivers);
  }

  // User Methods
  loginUser(username: string, password: string): Observable<User | null> {
    const users = this.usersSubject.getValue();
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      this.currentUserSubject.next(user);
      localStorage.setItem('currentUser', JSON.stringify(user));
      localStorage.setItem('datUsername', user.username);
    }
    
    return new Observable(observer => {
      observer.next(user || null);
      observer.complete();
    });
  }

  registerUser(user: User): Observable<boolean> {
    const users = this.usersSubject.getValue();
    
    // Check if user already exists
    if (users.find(u => u.username === user.username)) {
      return new Observable(observer => {
        observer.next(false);
        observer.complete();
      });
    }

    user.id = Date.now().toString();
    users.push(user);
    this.usersSubject.next(users);
    localStorage.setItem('users', JSON.stringify(users));

    return new Observable(observer => {
      observer.next(true);
      observer.complete();
    });
  }

  logoutUser(): void {
    this.currentUserSubject.next(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('datUsername');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.getValue();
  }

  updateUserProfile(updatedUser: User): Observable<boolean> {
    const users = this.usersSubject.getValue();
    const index = users.findIndex(u => u.id === updatedUser.id);
    
    if (index !== -1) {
      users[index] = updatedUser;
      this.usersSubject.next(users);
      this.currentUserSubject.next(updatedUser);
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));

      return new Observable(observer => {
        observer.next(true);
        observer.complete();
      });
    }

    return new Observable(observer => {
      observer.next(false);
      observer.complete();
    });
  }

  // Order Methods
  createOrder(order: Order): Observable<Order> {
    const orders = this.ordersSubject.getValue();
    order.id = Date.now().toString();
    order.date = new Date();
    orders.push(order);
    this.ordersSubject.next(orders);
    localStorage.setItem('orders', JSON.stringify(orders));

    return new Observable(observer => {
      observer.next(order);
      observer.complete();
    });
  }

  getUserOrders(userId: string): Observable<Order[]> {
    const orders = this.ordersSubject.getValue();
    const userOrders = orders.filter(o => o.userId === userId);

    return new Observable(observer => {
      observer.next(userOrders);
      observer.complete();
    });
  }

  updateOrderStatus(orderId: string, status: string): Observable<boolean> {
    const orders = this.ordersSubject.getValue();
    const order = orders.find(o => o.id === orderId);

    if (order) {
      order.status = status;
      this.ordersSubject.next(orders);
      localStorage.setItem('orders', JSON.stringify(orders));

      return new Observable(observer => {
        observer.next(true);
        observer.complete();
      });
    }

    return new Observable(observer => {
      observer.next(false);
      observer.complete();
    });
  }

  // Driver Methods
  getAllDrivers(): Observable<Driver[]> {
    return new Observable(observer => {
      observer.next(this.driversSubject.getValue());
      observer.complete();
    });
  }

  getDriverById(driverId: string): Observable<Driver | null> {
    const driver = this.driversSubject.getValue().find(d => d.id === driverId);

    return new Observable(observer => {
      observer.next(driver || null);
      observer.complete();
    });
  }

  updateDriver(driver: Driver): Observable<boolean> {
    const drivers = this.driversSubject.getValue();
    const index = drivers.findIndex(d => d.id === driver.id);

    if (index !== -1) {
      drivers[index] = driver;
      this.driversSubject.next(drivers);
      localStorage.setItem('drivers', JSON.stringify(drivers));

      return new Observable(observer => {
        observer.next(true);
        observer.complete();
      });
    }

    return new Observable(observer => {
      observer.next(false);
      observer.complete();
    });
  }
}