import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Training {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class TrainingService {
  private baseUrl = 'http://localhost:3000/trainings';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Training[]> {
    return this.http.get<Training[]>(this.baseUrl);
  }

  getById(id: number): Observable<Training> {
    return this.http.get<Training>(`${this.baseUrl}/${id}`);
  }

  create(payload: Omit<Training, 'id'>): Observable<Training> {
    return this.http.post<Training>(this.baseUrl, payload);
  }

  update(id: number, payload: Omit<Training, 'id'>): Observable<Training> {
    return this.http.put<Training>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}