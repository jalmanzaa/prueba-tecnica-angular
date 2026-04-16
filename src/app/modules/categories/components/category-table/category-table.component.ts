import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Category } from '../../models/category.model';

@Component({
  selector: 'app-category-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './category-table.component.html',
  // styleUrls: ['./category-table.component.css']
})
export class CategoryTableComponent {
  @Input() categories: Category[] = [];
  @Input() isLoading: boolean = false;
  @Input() hasError: boolean = false;

  @Output() edit = new EventEmitter<Category>();
  @Output() toggleStatus = new EventEmitter<Category>();
  @Output() delete = new EventEmitter<Category>();

  onEdit(category: Category): void {
    this.edit.emit(category);
  }

  onToggleStatus(category: Category): void {
    this.toggleStatus.emit(category);
  }

  onDelete(category: Category): void {
    if (confirm(`¿Deseas eliminar la categoría "${category.name}"?`)) {
      this.delete.emit(category);
    }
  }

  getStatusBadgeClass(status: string): string {
    return status === 'active'
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';
  }

  getStatusText(status: string): string {
    return status === 'active' ? 'Activa' : 'Inactiva';
  }
}