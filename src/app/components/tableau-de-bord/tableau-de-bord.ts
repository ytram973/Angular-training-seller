import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrainingService, Training } from '../../services/training';
import { AuthService } from '../../services/auth';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-tableau-de-bord',
  imports: [CommonModule, RouterModule],
  templateUrl: './tableau-de-bord.html',
  styleUrl: './tableau-de-bord.css',
})
export class TableauDeBord {
  trainings = signal<Training[]>([]);
  errorMessage = signal('');

  private trainingService = inject(TrainingService);
  private auth = inject(AuthService);

  constructor() {
  console.log('🎯 TableauDeBord constructor:', {
    isAdmin: this.auth.isAdmin(),
    currentUser: this.auth.getCurrentUser()
  });
  
  if (!this.auth.isAdmin()) {
    this.errorMessage.set('Accès refusé.');
    return;
  }

  this.loadTrainings();
}

  loadTrainings() {
    this.trainingService.getAll().subscribe({
      next: (data) => this.trainings.set(data),
      error: () => this.errorMessage.set('Erreur chargement formations'),
    });
  }

  deleteTraining(id: string) {
    if (!this.auth.isAdmin()) return;

    if (!confirm('Supprimer cette formation ?')) return;

    this.trainingService.delete(id).subscribe({
      next: () => {
        this.trainings.set(this.trainings().filter(t => t.id !== id));
      },
      error: () => this.errorMessage.set('Erreur suppression'),
    });
  }
}