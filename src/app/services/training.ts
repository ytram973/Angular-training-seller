import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Training {
  id: string;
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
  private generateId(): string {
    return Math.random().toString(36).substring(2, 6);
  }
  getAll(): Observable<Training[]> {
    return this.http.get<Training[]>(this.baseUrl);
  }

  getById(id: string): Observable<Training> {
    return this.http.get<Training>(`${this.baseUrl}/${id}`);
  }

  create(payload: Omit<Training, 'id'>): Observable<Training> {
    const newTraining = { 
      ...payload, 
      id: this.generateId() 
    };
    return this.http.post<Training>(this.baseUrl, newTraining);
  }

  update(id: string, payload: Omit<Training, 'id'>): Observable<Training> {
    return this.http.put<Training>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}