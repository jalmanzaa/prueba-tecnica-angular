export interface Category {
  id: string | number;
  code: string;
  name: string;
  description: string;
  status: 'active' | 'inactive';
  createdAt?: Date;
}

export enum CategoryStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}