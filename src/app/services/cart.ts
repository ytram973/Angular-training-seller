import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })

export class CartService {
  private storageKey = 'cart';
  private cart: any[] = [];
  private isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.loadCart();
  }

  addToCart(item: any): void {
    this.cart.push(item);
    this.saveCart();
  }

  getCart(): any[] {
    return this.cart;
  }

  private saveCart(): void {
    if (this.isBrowser) {
      localStorage.setItem(this.storageKey, JSON.stringify(this.cart));
    }
  }

  private loadCart(): void {
    if (!this.isBrowser) return;

    const data = localStorage.getItem(this.storageKey);
    if (data) {
      this.cart = JSON.parse(data);
    }
  }
}
