import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-sign-up-form',
  imports: [FormsModule, CommonModule],
  templateUrl: './sign-up-form.html',
  styleUrl: './sign-up-form.css',
})
export class SignUpForm {
  model = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  };

  loading = false;
  errorMessage = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSaveCustomer(form: NgForm) {
    this.errorMessage = '';
    if (form.invalid) return;

    if (this.model.password !== this.model.confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.loading = true;

    this.auth.signup({
      firstName: this.model.firstName,
      lastName: this.model.lastName,
      email: this.model.email,
      password: this.model.password,
    }).subscribe({
      next: () => {
        this.loading = false;
        form.resetForm();
        this.router.navigateByUrl('/signIn');
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Erreur lors de la création du compte.';
      },
    });
  }
}
