import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { TrainingService } from '../../services/training';

@Component({
  selector: 'app-training-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './training-form-crud.html',
})
export class TrainingFormCrud implements OnInit {
  form: FormGroup;
  isEditMode = false;
  trainingId: string | null = null;
  errorMessage = '';
  isSubmitting = false;

  private fb = inject(FormBuilder);
  private trainingService = inject(TrainingService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  constructor() {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      category: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      quantity: [0, [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit() {
    const rawId = this.route.snapshot.paramMap.get('id');

    // Mode edit seulement si id existe ET est un nombre valide
    if (rawId && rawId !== 'new') {
      this.isEditMode = true;
      this.trainingId = rawId;
      this.loadTraining(rawId);
    }
  }

  loadTraining(id: string) {
    this.trainingService.getById(id).subscribe({
      next: (training) => this.form.patchValue(training),
      error: () => (this.errorMessage = 'Erreur lors du chargement de la formation'),
    });
  }

  onSubmit() {
    if (this.form.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = '';

    const formData = this.form.value; // {title, description, category, price, quantity}

    if (this.isEditMode && this.trainingId !== null) {
      this.trainingService.update(this.trainingId, formData).subscribe({
        next: () => this.router.navigateByUrl('/admin'),
        error: () => {
          this.errorMessage = 'Erreur lors de la modification';
          this.isSubmitting = false;
        },
      });
    } else {
      this.trainingService.create(formData).subscribe({
        next: () => this.router.navigateByUrl('/admin'),
        error: () => {
          this.errorMessage = 'Erreur lors de la création';
          this.isSubmitting = false;
        },
      });
    }
  }
}
