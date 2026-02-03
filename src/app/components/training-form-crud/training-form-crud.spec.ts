import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrainingFormCrud } from './training-form-crud';

describe('TrainingFormCrud', () => {
  let component: TrainingFormCrud;
  let fixture: ComponentFixture<TrainingFormCrud>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrainingFormCrud]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrainingFormCrud);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
