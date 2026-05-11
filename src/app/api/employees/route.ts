import { NextRequest, NextResponse } from 'next/server';

import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from '@/lib/db';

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
    const employees = getEmployees();
    return NextResponse.json(employees);
  } catch (error) {
    console.error('Employees API error:', error);
    return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    createEmployee({
      code: readText(formData, 'code'),
      fullName: readText(formData, 'fullName'),
      phone: readText(formData, 'phone') || null,
      role: readText(formData, 'role'),
      status: readText(formData, 'status'),
      wageType: readText(formData, 'wageType'),
      wageRate: readNumber(formData, 'wageRate'),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Create employee error:', error);
    return NextResponse.json({ error: 'Failed to create employee' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData();
    const id = readNumber(formData, 'id');
    
    updateEmployee(id, {
      code: readText(formData, 'code'),
      fullName: readText(formData, 'fullName'),
      phone: readText(formData, 'phone') || null,
      role: readText(formData, 'role'),
      status: readText(formData, 'status'),
      wageType: readText(formData, 'wageType'),
      wageRate: readNumber(formData, 'wageRate'),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update employee error:', error);
    return NextResponse.json({ error: 'Failed to update employee' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    
    deleteEmployee(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete employee error:', error);
    return NextResponse.json({ error: 'Failed to delete employee' }, { status: 500 });
  }
}
