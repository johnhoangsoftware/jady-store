import { NextRequest, NextResponse } from 'next/server';

import { getProducts, getEmployees, getMovements, moveInventory } from '@/lib/db';

export async function GET() {
  try {
    const products = getProducts();
    const employees = getEmployees();
    const movements = getMovements(20);
    
    return NextResponse.json({ products, employees, movements });
  } catch (error) {
    console.error('Production API error:', error);
    return NextResponse.json({ error: 'Failed to fetch production data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const productId = Number(formData.get('productId'));
    const fromStage = formData.get('fromStage') as string;
    const toStage = formData.get('toStage') as string;
    const quantity = Number(formData.get('quantity'));
    const employeeId = formData.get('employeeId') ? Number(formData.get('employeeId')) : null;
    const note = formData.get('note') as string | null;

    moveInventory({
      productId,
      fromStage: fromStage as 'cut' | 'sewing' | 'finished' | 'sold',
      toStage: toStage as 'cut' | 'sewing' | 'finished' | 'sold',
      quantity,
      employeeId,
      note,
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Move inventory error:', error);
    return NextResponse.json({ error: 'Failed to move inventory' }, { status: 500 });
  }
}
