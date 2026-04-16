import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Category } from '../models/category.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private categories: Category[] = [
    {
      id: '1',
      code: 'CAT001',
      name: 'Electrónica',
      description: 'Productos electrónicos en general',
      status: 'active',
      createdAt: new Date()
    },
    {
      id: '2',
      code: 'CAT002',
      name: 'Ropa',
      description: 'Prendas de vestir',
      status: 'active',
      createdAt: new Date()
    },
    {
      id: '3',
      code: 'CAT003',
      name: 'Libros',
      description: 'Libros y material de lectura',
      status: 'inactive',
      createdAt: new Date()
    }
  ];

  private categoriesSubject = new BehaviorSubject<Category[]>([...this.categories]);
  public categories$ = this.categoriesSubject.asObservable();

  constructor() { 
    // Mostrar primeros datos
    this.categoriesSubject.next([...this.categories]);
  }

  // Obtener todas las categorías
  getCategories(): Observable<Category[]> {
    return of([...this.categories]).pipe(
      delay(500)
    );
  }

  // Obtener categoría por ID
  getCategoryById(id: string): Observable<Category | undefined> {
    return of(this.categories.find(c => c.id === id)).pipe(
      delay(300)
    );
  }

  // Creación de categorías
  createCategory(category: Omit<Category, 'id' | 'createdAt'>): Observable<Category> {
    const newCategory: Category = {
      ...category,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    
    this.categories.push(newCategory);
    this.categoriesSubject.next([...this.categories]);
    
    return of(newCategory).pipe(delay(300));
  }

  // Actualización de categoría
  updateCategory(id: string, updates: Partial<Category>): Observable<Category | null> {
    const index = this.categories.findIndex(c => c.id === id);
    
    if (index === -1) {
      return of(null).pipe(delay(300));
    }

    this.categories[index] = { ...this.categories[index], ...updates };
    this.categoriesSubject.next([...this.categories]);
    
    return of(this.categories[index]).pipe(delay(300));
  }

  // Cambio de estado de categoría
  toggleCategoryStatus(id: string): Observable<Category | null> {
    const category = this.categories.find(c => c.id === id);
    
    if (!category) {
      return of(null).pipe(delay(300));
    }

    category.status = category.status === 'active' ? 'inactive' : 'active';
    this.categoriesSubject.next([...this.categories]);
    
    return of(category).pipe(delay(300));
  }

  // Búsqueda de categorías por nombre o código
  searchCategories(query: string): Observable<Category[]> {
    return of([...this.categories]).pipe(
      delay(300),
      map(categories => 
        categories.filter(c =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.code.toLowerCase().includes(query.toLowerCase())
        )
      )
    );
  }
}