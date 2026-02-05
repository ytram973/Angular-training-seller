import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-sign-in',
  imports: [CommonModule, FormsModule],
  templateUrl: './sign-in-form.html',
})
export class SignInForm {
  model = { email: '', password: '' };
  loading = false;
  errorMessage = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(form: NgForm) {
  this.errorMessage = '';
  if (form.invalid) return;

  this.loading = true;

  const payload = {
    email: this.model.email.trim().toLowerCase(),
    password: this.model.password,
  };

  this.auth.signin(payload).subscribe({
    next: () => {
      this.loading = false;
      this.router.navigateByUrl('/');
    },
    error: (err) => {
      this.loading = false;
      this.errorMessage =
        err?.message === 'INVALID_CREDENTIALS'
          ? 'Email ou mot de passe incorrect.'
          : 'Erreur serveur.';
    },
  });
}

}
