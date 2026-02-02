import { Component, OnInit } from '@angular/core';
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
export class FormListComponent implements OnInit {

  trainings: Training[] = [];

  constructor(
    private cartService: CartService,
    private router: Router,
    private trainingService: TrainingService
  ) {}

  ngOnInit(): void {
    this.trainingService
      .getAll()
      .subscribe(data => this.trainings = data);
  }

  onAddToCart(training: Training) {
    this.cartService.addToCart(training);
  }

  goToCart() {
    this.router.navigateByUrl('cart');
  }
}
