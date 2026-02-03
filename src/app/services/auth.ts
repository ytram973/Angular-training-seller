import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';

export type Role = 'USER' | 'ADMIN';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  password: string; 
  role: Role;
}

export type CurrentUser = Omit<User, 'password'>;

export interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface SigninPayload {
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = 'http://localhost:3000/users';
  private storageKey = 'currentUser';
  private isBrowser: boolean;

  private currentUserSubject: BehaviorSubject<CurrentUser | null>;

  currentUser$ = new BehaviorSubject<CurrentUser | null>(null).asObservable();

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);

    const initial = this.readFromStorage();
    this.currentUserSubject = new BehaviorSubject<CurrentUser | null>(initial);
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  private readFromStorage(): CurrentUser | null {
    if (!this.isBrowser) return null;

    try {
      const raw = window.localStorage.getItem(this.storageKey);
      return raw ? (JSON.parse(raw) as CurrentUser) : null;
    } catch {
      return null;
    }
  }

  private setCurrentUser(user: CurrentUser | null) {
    if (this.isBrowser) {
      if (user) window.localStorage.setItem(this.storageKey, JSON.stringify(user));
      else window.localStorage.removeItem(this.storageKey);
    }
    this.currentUserSubject.next(user);
  }

  signup(payload: SignupPayload): Observable<CurrentUser> {
    const finalPayload: Omit<User, 'id'> = { ...payload, role: 'USER' };

    return this.http.post<User>(this.baseUrl, finalPayload).pipe(
      map((created) => {
        const { password, ...safe } = created;
        return safe;
      })
    );
  }

  signin(payload: SigninPayload): Observable<CurrentUser> {
    const url =
      `${this.baseUrl}?email=${encodeURIComponent(payload.email)}` +
      `&password=${encodeURIComponent(payload.password)}`;

    return this.http.get<User[]>(url).pipe(
      map((users) => {
        if (!users.length) throw new Error('INVALID_CREDENTIALS');

        const { password, ...safeUser } = users[0];
        this.setCurrentUser(safeUser);
        return safeUser;
      })
    );
  }

  logout(): void {
    this.setCurrentUser(null);
  }

  getCurrentUser(): CurrentUser | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return !!this.getCurrentUser();
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'ADMIN';
  }
}
