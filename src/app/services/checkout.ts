import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, throwError, of } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';
import { CartService, CartItem } from './cart';
import { Training } from './training';
import { AuthService } from './auth';

interface OrderItem {
  trainingId: string;
  title: string;
  price: number;
  quantity: number;
}

interface Order {
  id?: string;
  userId: string;
  createdAt: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
}

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private trainingsUrl = 'http://localhost:3000/trainings';
  private ordersUrl = 'http://localhost:3000/orders';

  constructor(
    private http: HttpClient,
    private cart: CartService,
    private auth: AuthService
  ) { }

  validateAndCheckout(): Observable<Order> {
    const user = this.auth.getCurrentUser();
    if (!user) {
      return throwError(() => new Error('NOT_AUTHENTICATED'));
    }

    const cartItems = this.cart.getCartItems();
    if (!cartItems.length) {
      return throwError(() => new Error('CART_EMPTY'));
    }

    return this.http.get<Training[]>(this.trainingsUrl).pipe(
      switchMap((trainings) => {
        const errors: string[] = [];
        const updates: Observable<Training>[] = [];

        for (const item of cartItems) {
          const training = trainings.find(t => t.id === item.trainingId);

          if (!training) {
            errors.push(`Formation "${item.title}" introuvable`);
            continue;
          }

          if (training.quantity < item.quantity) {
            errors.push(
              `Stock insuffisant pour "${item.title}" (demandé: ${item.quantity}, disponible: ${training.quantity})`
            );
            continue;
          }

          updates.push(
            this.http.patch<Training>(`${this.trainingsUrl}/${training.id}`, {
              quantity: training.quantity - item.quantity
            })
          );
        }

        if (errors.length) {
          return throwError(() => new Error(errors.join(', ')));
        }

        if (updates.length === 0) {
          return of([]);
        }
        return forkJoin(updates);
      }),
      switchMap(() => {
        const order: Order = {
          userId: user.id,
          createdAt: new Date().toISOString(),
          items: cartItems.map(item => ({
            trainingId: item.trainingId,
            title: item.title,
            price: item.price,
            quantity: item.quantity
          })),
          total: this.cart.getTotal(),
          status: 'completed'
        };

        return this.http.post<Order>(this.ordersUrl, order);
      }),
      map((order) => {
        this.cart.clearCart();
        return order;
      })
    );
  }

  getUserOrders(userId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.ordersUrl}?userId=${userId}&_sort=createdAt&_order=desc`);
  }
}