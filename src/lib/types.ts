import type { Stage, WageType } from './constants';

export type Product = {
  id: number;
  code: string;
  name: string;
  category: string;
  size: string;
  color: string;
  price: number;
  imageUrl: string | null;
  cutQuantity: number;
  sewingQuantity: number;
  finishedQuantity: number;
  soldQuantity: number;
  createdAt: string;
  updatedAt: string;
};

export type Employee = {
  id: number;
  code: string;
  fullName: string;
  phone: string | null;
  role: string;
  status: string;
  wageType: WageType;
  wageRate: number;
  processedQuantity: number;
  createdAt: string;
  updatedAt: string;
};

export type Movement = {
  id: number;
  productId: number;
  productName: string;
  employeeId: number | null;
  employeeName: string | null;
  fromStage: Stage;
  toStage: Stage;
  quantity: number;
  note: string | null;
  createdAt: string;
};

export type DashboardData = {
  products: Product[];
  employees: Employee[];
  movements: Movement[];
  stats: {
    totalProducts: number;
    totalCut: number;
    totalSewing: number;
    totalFinished: number;
    totalSold: number;
    lowStockCount: number;
  };
  lowStockProducts: Product[];
};
