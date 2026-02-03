import { Component, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, CurrentUser } from './services/auth';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  protected readonly title = signal('Training Angular');

  user: CurrentUser | null = null;

  constructor(private auth: AuthService, private router: Router) {
    this.auth.currentUser$.subscribe((u) => (this.user = u));
  }

  get isLoggedIn(): boolean {
    return !!this.user;
  }

  get isAdmin(): boolean {
    return this.user?.role === 'ADMIN';
  }

  goToAdmin() {
    this.router.navigateByUrl('/admin');
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }
}
