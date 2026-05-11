import { NextRequest, NextResponse } from 'next/server';

import { getProducts, createProduct, updateProduct, deleteProduct } from '@/lib/db';

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function readNumber(formData: FormData, key: string) {
  const value = Number(readText(formData, key));
  return Number.isFinite(value) ? value : 0;
}

export async function GET() {
  try {
    const products = getProducts();
    return NextResponse.json(products);
  } catch (error) {
    console.error('Products API error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    createProduct({
      code: readText(formData, 'code'),
      name: readText(formData, 'name'),
      category: readText(formData, 'category'),
      size: readText(formData, 'size'),
      color: readText(formData, 'color'),
      price: readNumber(formData, 'price'),
      imageUrl: readText(formData, 'imageUrl') || null,
      cutQuantity: readNumber(formData, 'cutQuantity'),
      sewingQuantity: readNumber(formData, 'sewingQuantity'),
      finishedQuantity: readNumber(formData, 'finishedQuantity'),
      soldQuantity: readNumber(formData, 'soldQuantity'),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData();
    const id = readNumber(formData, 'id');
    
    updateProduct(id, {
      code: readText(formData, 'code'),
      name: readText(formData, 'name'),
      category: readText(formData, 'category'),
      size: readText(formData, 'size'),
      color: readText(formData, 'color'),
      price: readNumber(formData, 'price'),
      imageUrl: readText(formData, 'imageUrl') || null,
      cutQuantity: readNumber(formData, 'cutQuantity'),
      sewingQuantity: readNumber(formData, 'sewingQuantity'),
      finishedQuantity: readNumber(formData, 'finishedQuantity'),
      soldQuantity: readNumber(formData, 'soldQuantity'),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    
    deleteProduct(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
