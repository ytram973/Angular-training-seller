import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart';
import { CheckoutService } from '../../services/checkout';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  items = signal<CartItem[]>([]);
  total = signal(0);
  errorMessage = signal('');
  successMessage = signal('');
  isProcessing = signal(false);

  private cartService = inject(CartService);
  private checkoutService = inject(CheckoutService);
  private auth = inject(AuthService);
  private router = inject(Router);

  ngOnInit() {
    this.loadCart();

    // S'abonner aux changements du panier
    this.cartService.cartItems$.subscribe(items => {
      this.items.set(items);
      this.total.set(this.cartService.getTotal());
    });
  }

  loadCart() {
    this.items.set(this.cartService.getCartItems());
    this.total.set(this.cartService.getTotal());
  }

  increaseQuantity(trainingId: string) {
    const item = this.items().find(i => i.trainingId === trainingId);
    if (item) {
      this.cartService.updateQuantity(trainingId, item.quantity + 1);
    }
  }

  decreaseQuantity(trainingId: string) {
    const item = this.items().find(i => i.trainingId === trainingId);
    if (item && item.quantity > 1) {
      this.cartService.updateQuantity(trainingId, item.quantity - 1);
    }
  }

  removeItem(trainingId: string) {
    if (confirm('Retirer cet article du panier ?')) {
      this.cartService.removeItem(trainingId);
    }
  }

  checkout() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/signIn'], { queryParams: { redirectTo: '/cart' } });
      return;
    }

    this.isProcessing.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.checkoutService.validateAndCheckout().subscribe({
      next: (order) => {
        this.successMessage.set('Commande validée avec succès !');
        setTimeout(() => {
          this.router.navigateByUrl('/');
        }, 2000);
      },
      error: (err) => {
        this.errorMessage.set(err.message || 'Erreur lors de la validation');
        this.isProcessing.set(false);
      }
    });
  }
}