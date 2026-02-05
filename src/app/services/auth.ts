import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map } from 'rxjs';
import bcrypt from 'bcryptjs';

export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  role: Role;
}

export type CurrentUser = Omit<User, 'passwordHash'>;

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
  currentUser$: Observable<CurrentUser | null>;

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
    const raw = window.sessionStorage.getItem(this.storageKey);
    return raw ? (JSON.parse(raw) as CurrentUser) : null;
  } catch {
    return null;
  }
}

private setCurrentUser(user: CurrentUser | null) {
  if (this.isBrowser) {
    if (user) window.sessionStorage.setItem(this.storageKey, JSON.stringify(user));
    else window.sessionStorage.removeItem(this.storageKey);
  }
  this.currentUserSubject.next(user);
}

  
  signup(payload: SignupPayload): Observable<CurrentUser> {
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(payload.password, salt);

    const finalPayload: Omit<User, 'id'> = {
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      passwordHash,
      role: 'USER',
    };

    return this.http.post<User>(this.baseUrl, finalPayload).pipe(
      map((created) => {
        const { passwordHash, ...safe } = created;
        return safe;
      })
    );
  }

 
  signin(payload: SigninPayload): Observable<CurrentUser> {
    const url = `${this.baseUrl}?email=${encodeURIComponent(payload.email)}`;

    return this.http.get<User[]>(url).pipe(
      map((users) => {
        if (!users.length) throw new Error('INVALID_CREDENTIALS');

        const user = users[0];
        const ok = bcrypt.compareSync(payload.password, user.passwordHash);

        if (!ok) throw new Error('INVALID_CREDENTIALS');

        const { passwordHash, ...safeUser } = user;
        this.setCurrentUser(safeUser);
        return safeUser;
      })
    );
  }

logout(): void {
  // Supprimer tous les paniers du sessionStorage
  if (this.isBrowser) {
    const keys = Object.keys(window.sessionStorage);
    keys.forEach(key => {
      if (key.startsWith('cart_')) {
        window.sessionStorage.removeItem(key);
      }
    });
  }
  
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
