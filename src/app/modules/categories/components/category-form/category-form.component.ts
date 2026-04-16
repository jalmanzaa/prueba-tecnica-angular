import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './category-form.component.html',
  // styleUrls: ['./category-form.component.css']
})
export class CategoryFormComponent implements OnInit {
  categoryForm!: FormGroup;
  isLoading: boolean = false;
  isSubmitting: boolean = false;
  isEditMode: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  categoryId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.categoryId = params['id'];
        this.loadCategory(params['id']);
      }
    });
  }

  private initializeForm(): void {
    this.categoryForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      status: ['active', Validators.required]
    });
  }

  private loadCategory(id: string): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getCategoryById(id).subscribe({
      next: (category) => {
        if (category) {
          this.categoryForm.patchValue({
            code: category.code,
            name: category.name,
            description: category.description,
            status: category.status
          });
          this.isLoading = false;
          this.cdr.markForCheck();
        } else {
          this.errorMessage = 'Categoría no encontrada.';
          this.isLoading = false;
          this.cdr.markForCheck();
          setTimeout(() => this.router.navigate(['/categories']), 2000);
        }
      },
      error: () => {
        this.errorMessage = 'Error al cargar la categoría.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      this.markFormGroupTouched(this.categoryForm);
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formData = this.categoryForm.value;

    if (this.isEditMode && this.categoryId) {
      this.categoryService.updateCategory(this.categoryId, formData).subscribe({
        next: () => {
          this.successMessage = 'Categoría actualizada correctamente.';
          this.isSubmitting = false;
          this.cdr.markForCheck();
          setTimeout(() => this.router.navigate(['/categories']), 1500);
        },
        error: () => {
          this.errorMessage = 'Error al actualizar la categoría.';
          this.isSubmitting = false;
          this.cdr.markForCheck();
        }
      });
    } else {
      this.categoryService.createCategory(formData).subscribe({
        next: () => {
          this.successMessage = 'Categoría creada correctamente.';
          this.isSubmitting = false;
          this.cdr.markForCheck();
          setTimeout(() => this.router.navigate(['/categories']), 1500);
        },
        error: () => {
          this.errorMessage = 'Error al crear la categoría.';
          this.isSubmitting = false;
          this.cdr.markForCheck();
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/categories']);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  get code() {
    return this.categoryForm.get('code');
  }

  get name() {
    return this.categoryForm.get('name');
  }

  get description() {
    return this.categoryForm.get('description');
  }

  get status() {
    return this.categoryForm.get('status');
  }

  getFormTitle(): string {
    return this.isEditMode ? 'Editar Categoría' : 'Crear Nueva Categoría';
  }

  getSubmitButtonText(): string {
    return this.isSubmitting
      ? (this.isEditMode ? 'Actualizando...' : 'Creando...')
      : (this.isEditMode ? 'Actualizar' : 'Crear');
  }
}