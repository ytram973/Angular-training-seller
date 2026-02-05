import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth';
import { Training } from './training';

export interface CartItem {
  trainingId: string;
  title: string;
  price: number;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private isBrowser: boolean;
  private cartItemsSubject: BehaviorSubject<CartItem[]>;
  public cartItems$: Observable<CartItem[]>;

  constructor(
    private auth: AuthService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    const initial = this.readFromStorage();
    this.cartItemsSubject = new BehaviorSubject<CartItem[]>(initial);
    this.cartItems$ = this.cartItemsSubject.asObservable();
  }

  private getStorageKey(): string {
    const user = this.auth.getCurrentUser();
    return user ? `cart_${user.id}` : 'cart_guest';
  }

  private readFromStorage(): CartItem[] {
    if (!this.isBrowser) return [];
    try {
      const raw = window.sessionStorage.getItem(this.getStorageKey());
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(items: CartItem[]) {
    if (!this.isBrowser) return;
    window.sessionStorage.setItem(this.getStorageKey(), JSON.stringify(items));
    this.cartItemsSubject.next(items);
  }

  getCartItems(): CartItem[] {
    return this.cartItemsSubject.value;
  }

  addToCart(training: Training): void {
    const items = [...this.cartItemsSubject.value];
    const existing = items.find(i => i.trainingId === training.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      items.push({
        trainingId: training.id,
        title: training.title,
        price: training.price,
        quantity: 1
      });
    }

    this.saveToStorage(items);
  }

  updateQuantity(trainingId: string, quantity: number): void {
    const items = [...this.cartItemsSubject.value];
    const item = items.find(i => i.trainingId === trainingId);

    if (item) {
      if (quantity <= 0) {
        this.removeItem(trainingId);
      } else {
        item.quantity = quantity;
        this.saveToStorage(items);
      }
    }
  }

  removeItem(trainingId: string): void {
    const items = this.cartItemsSubject.value.filter(i => i.trainingId !== trainingId);
    this.saveToStorage(items);
  }

  clearCart(): void {
    this.saveToStorage([]);
  }

  getTotal(): number {
    return this.cartItemsSubject.value.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  getItemCount(): number {
    return this.cartItemsSubject.value.reduce(
      (sum, item) => sum + item.quantity,
      0
    );
  }
}

