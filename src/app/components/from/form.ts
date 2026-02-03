import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.js';
import { Router } from '@angular/router';
import { TrainingService, Training } from '../../services/training.js';

@Component({
  selector: 'app-form-list',
  imports: [CommonModule],
  templateUrl: './form.html',
  styleUrls: ['./form.css'],
})
export class FormListComponent {
  trainings = signal<Training[]>([]);
  
  private cartService = inject(CartService);
  private router = inject(Router);
  private trainingService = inject(TrainingService);

  constructor() {
    this.loadTrainings();
  }

  loadTrainings() {
    this.trainingService
      .getAll()
      .subscribe(data => this.trainings.set(data));
  }

  onAddToCart(training: Training) {
    this.cartService.addToCart(training);
  }

  goToCart() {
    this.router.navigateByUrl('/cart');
  }
}