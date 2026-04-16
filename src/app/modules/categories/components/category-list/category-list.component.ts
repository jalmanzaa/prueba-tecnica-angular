import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models/category.model';
import { SearchBarComponent } from '../search-bar/search-bar.component';
import { CategoryTableComponent } from '../category-table/category-table.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, SearchBarComponent, CategoryTableComponent],
  templateUrl: './category-list.component.html',
  // styleUrls: ['./category-list.component.css']
})
export class CategoryListComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  isLoading: boolean = false;
  hasError: boolean = false;
  searchQuery: string = '';

  private destroy$ = new Subject<void>();

  constructor(
    private categoryService: CategoryService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCategories(): void {
    this.isLoading = true;
    this.hasError = false;

    this.categoryService.getCategories()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (categories) => {
          this.categories = categories;
          this.filteredCategories = categories;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.hasError = true;
          this.isLoading = false;
          this.cdr.markForCheck();
        }
      });
  }

  onSearch(searchTerm: string): void {
    this.searchQuery = searchTerm;

    if (!searchTerm.trim()) {
      this.filteredCategories = this.categories;
      return;
    }

    this.categoryService.searchCategories(searchTerm)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (results) => {
          this.filteredCategories = results;
          this.cdr.markForCheck();
        },
        error: () => {
          this.hasError = true;
          this.cdr.markForCheck();
        }
      });
  }

  onEdit(category: Category): void {
    this.router.navigate(['/categories/edit', category.id]);
  }

  onToggleStatus(category: Category): void {
    this.categoryService.toggleCategoryStatus(String(category.id))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadCategories();
        },
        error: () => {
          this.hasError = true;
          this.cdr.markForCheck();
        }
      });
  }

  onDelete(category: Category): void {
    console.log('Eliminar categoría:', category);
  }

  goToCreate(): void {
    this.router.navigate(['/categories/create']);
  }

  retryLoadCategories(): void {
    this.loadCategories();
  }
}