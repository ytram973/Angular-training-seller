import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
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

  constructor(private authService: AuthService) {}

  onSaveCustomer(form: NgForm) {
    this.errorMessage = '';

    if (form.invalid) return;

    if (this.model.password !== this.model.confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.loading = true;

    const payload = {
      firstName: this.model.firstName,
      lastName: this.model.lastName,
      email: this.model.email,
      password: this.model.password,
    };

    this.authService.signup(payload).subscribe({
      next: (user) => {
        console.log('User created:', user);
        this.loading = false;
        form.resetForm();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Erreur lors de la création du compte.';
      },
    });
  }
}
