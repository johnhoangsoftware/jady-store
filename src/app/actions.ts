"use server";

import { revalidatePath } from 'next/cache';

import {
  createEmployee,
  createProduct,
  deleteEmployee,
  deleteProduct,
  moveInventory,
  updateEmployee,
  updateProduct
} from '@/lib/db';

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function readOptionalText(formData: FormData, key: string) {
  const value = readText(formData, key);
  return value.length > 0 ? value : null;
}

function readNumber(formData: FormData, key: string) {
  const value = Number(readText(formData, key));
  return Number.isFinite(value) ? value : 0;
}

function refreshViews() {
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath('/production');
  revalidatePath('/employees');
}

export async function handleCreateProduct(formData: FormData) {
  createProduct({
    code: readText(formData, 'code'),
    name: readText(formData, 'name'),
    category: readText(formData, 'category'),
    size: readText(formData, 'size'),
    color: readText(formData, 'color'),
    price: readNumber(formData, 'price'),
    imageUrl: readOptionalText(formData, 'imageUrl'),
    cutQuantity: readNumber(formData, 'cutQuantity'),
    sewingQuantity: readNumber(formData, 'sewingQuantity'),
    finishedQuantity: readNumber(formData, 'finishedQuantity'),
    soldQuantity: readNumber(formData, 'soldQuantity')
  });

  refreshViews();
}

export async function handleUpdateProduct(formData: FormData) {
  const id = readNumber(formData, 'id');

  updateProduct(id, {
    code: readText(formData, 'code'),
    name: readText(formData, 'name'),
    category: readText(formData, 'category'),
    size: readText(formData, 'size'),
    color: readText(formData, 'color'),
    price: readNumber(formData, 'price'),
    imageUrl: readOptionalText(formData, 'imageUrl'),
    cutQuantity: readNumber(formData, 'cutQuantity'),
    sewingQuantity: readNumber(formData, 'sewingQuantity'),
    finishedQuantity: readNumber(formData, 'finishedQuantity'),
    soldQuantity: readNumber(formData, 'soldQuantity')
  });

  refreshViews();
}

export async function handleDeleteProduct(formData: FormData) {
  deleteProduct(readNumber(formData, 'id'));
  refreshViews();
}

export async function handleCreateEmployee(formData: FormData) {
  createEmployee({
    code: readText(formData, 'code'),
    fullName: readText(formData, 'fullName'),
    phone: readOptionalText(formData, 'phone'),
    role: readText(formData, 'role'),
    status: readText(formData, 'status'),
    wageType: readText(formData, 'wageType'),
    wageRate: readNumber(formData, 'wageRate')
  });

  refreshViews();
}

export async function handleUpdateEmployee(formData: FormData) {
  updateEmployee(readNumber(formData, 'id'), {
    code: readText(formData, 'code'),
    fullName: readText(formData, 'fullName'),
    phone: readOptionalText(formData, 'phone'),
    role: readText(formData, 'role'),
    status: readText(formData, 'status'),
    wageType: readText(formData, 'wageType'),
    wageRate: readNumber(formData, 'wageRate')
  });

  refreshViews();
}

export async function handleDeleteEmployee(formData: FormData) {
  deleteEmployee(readNumber(formData, 'id'));
  refreshViews();
}

export async function handleMoveInventory(formData: FormData) {
  moveInventory({
    productId: readNumber(formData, 'productId'),
    employeeId: (() => {
      const value = readText(formData, 'employeeId');
      return value.length > 0 ? Number(value) : null;
    })(),
    fromStage: readText(formData, 'fromStage') as 'cut' | 'sewing' | 'finished' | 'sold',
    toStage: readText(formData, 'toStage') as 'cut' | 'sewing' | 'finished' | 'sold',
    quantity: readNumber(formData, 'quantity'),
    note: readOptionalText(formData, 'note')
  });

  refreshViews();
}
