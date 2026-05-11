import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

import { LOW_STOCK_THRESHOLD, STAGES, type Stage } from './constants';
import type { DashboardData, Employee, Movement, Product } from './types';

const dbPath = path.join(process.cwd(), 'data', 'warehouse.sqlite');

let dbInstance: Database.Database | null = null;

function openDatabase() {
  if (dbInstance) {
    return dbInstance;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  dbInstance = new Database(dbPath);
  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('foreign_keys = ON');
  initDatabase(dbInstance);
  seedDatabase(dbInstance);

  return dbInstance;
}

function initDatabase(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      price REAL NOT NULL DEFAULT 0,
      image_url TEXT,
      cut_quantity INTEGER NOT NULL DEFAULT 0,
      sewing_quantity INTEGER NOT NULL DEFAULT 0,
      finished_quantity INTEGER NOT NULL DEFAULT 0,
      sold_quantity INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      phone TEXT,
      role TEXT NOT NULL,
      status TEXT NOT NULL,
      wage_type TEXT NOT NULL,
      wage_rate REAL NOT NULL DEFAULT 0,
      processed_quantity INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      employee_id INTEGER,
      from_stage TEXT NOT NULL,
      to_stage TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL
    );
  `);
}

function seedDatabase(database: Database.Database) {
  const productCount = database.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
  const employeeCount = database.prepare('SELECT COUNT(*) as count FROM employees').get() as { count: number };
  const movementCount = database.prepare('SELECT COUNT(*) as count FROM movements').get() as { count: number };

  if (productCount.count === 0) {
    const now = timestamp();
    const insert = database.prepare(`
      INSERT INTO products (
        code, name, category, size, color, price, image_url,
        cut_quantity, sewing_quantity, finished_quantity, sold_quantity,
        created_at, updated_at
      ) VALUES (
        @code, @name, @category, @size, @color, @price, @imageUrl,
        @cutQuantity, @sewingQuantity, @finishedQuantity, @soldQuantity,
        @createdAt, @updatedAt
      )
    `);

    const samples = [
      {
        code: 'SP-001',
        name: 'Áo thun basic cotton',
        category: 'Áo thun',
        size: 'M',
        color: 'Trắng',
        price: 129000,
        imageUrl: null,
        cutQuantity: 40,
        sewingQuantity: 18,
        finishedQuantity: 9,
        soldQuantity: 14
      },
      {
        code: 'SP-002',
        name: 'Hoodie oversize nỉ',
        category: 'Hoodie',
        size: 'L',
        color: 'Đen',
        price: 289000,
        imageUrl: null,
        cutQuantity: 30,
        sewingQuantity: 16,
        finishedQuantity: 21,
        soldQuantity: 8
      },
      {
        code: 'SP-003',
        name: 'Sơ mi công sở slim fit',
        category: 'Sơ mi',
        size: 'XL',
        color: 'Xanh navy',
        price: 249000,
        imageUrl: null,
        cutQuantity: 22,
        sewingQuantity: 11,
        finishedQuantity: 6,
        soldQuantity: 19
      }
    ];

    const insertProduct = database.transaction((items: typeof samples) => {
      for (const item of items) {
        insert.run({
          ...item,
          createdAt: now,
          updatedAt: now
        });
      }
    });

    insertProduct(samples);
  }

  if (employeeCount.count === 0) {
    const now = timestamp();
    const insert = database.prepare(`
      INSERT INTO employees (
        code, full_name, phone, role, status, wage_type, wage_rate,
        processed_quantity, created_at, updated_at
      ) VALUES (
        @code, @fullName, @phone, @role, @status, @wageType, @wageRate,
        @processedQuantity, @createdAt, @updatedAt
      )
    `);

    const samples = [
      {
        code: 'NV-001',
        fullName: 'Nguyễn Minh An',
        phone: '0901234567',
        role: 'Tổ trưởng may',
        status: 'Đang làm',
        wageType: 'PER_PRODUCT',
        wageRate: 4500,
        processedQuantity: 120
      },
      {
        code: 'NV-002',
        fullName: 'Trần Thu Hà',
        phone: '0912345678',
        role: 'Nhân viên cắt',
        status: 'Đang làm',
        wageType: 'PER_DAY',
        wageRate: 320000,
        processedQuantity: 84
      },
      {
        code: 'NV-003',
        fullName: 'Lê Quốc Bảo',
        phone: '0934567891',
        role: 'Kiểm kho',
        status: 'Tạm nghỉ',
        wageType: 'PER_DAY',
        wageRate: 300000,
        processedQuantity: 56
      }
    ] as const;

    const insertEmployee = database.transaction((items: typeof samples) => {
      for (const item of items) {
        insert.run({
          ...item,
          createdAt: now,
          updatedAt: now
        });
      }
    });

    insertEmployee(samples);
  }

  if (movementCount.count === 0) {
    const now = timestamp();
    const productRow = database.prepare('SELECT id FROM products ORDER BY id LIMIT 1').get() as { id: number } | undefined;
    const employeeRow = database.prepare('SELECT id FROM employees ORDER BY id LIMIT 1').get() as { id: number } | undefined;

    if (productRow) {
      database.prepare(`
        INSERT INTO movements (product_id, employee_id, from_stage, to_stage, quantity, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(productRow.id, employeeRow?.id ?? null, 'cut', 'sewing', 8, 'Khởi tạo dữ liệu mẫu', now);
    }
  }
}

function timestamp() {
  return new Date().toISOString();
}

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: Number(row.id),
    code: String(row.code),
    name: String(row.name),
    category: String(row.category),
    size: String(row.size),
    color: String(row.color),
    price: Number(row.price),
    imageUrl: row.imageUrl ? String(row.imageUrl) : null,
    cutQuantity: Number(row.cutQuantity),
    sewingQuantity: Number(row.sewingQuantity),
    finishedQuantity: Number(row.finishedQuantity),
    soldQuantity: Number(row.soldQuantity),
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt)
  };
}

function mapEmployee(row: Record<string, unknown>): Employee {
  return {
    id: Number(row.id),
    code: String(row.code),
    fullName: String(row.fullName),
    phone: row.phone ? String(row.phone) : null,
    role: String(row.role),
    status: String(row.status),
    wageType: String(row.wageType) as Employee['wageType'],
    wageRate: Number(row.wageRate),
    processedQuantity: Number(row.processedQuantity),
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt)
  };
}

function mapMovement(row: Record<string, unknown>): Movement {
  return {
    id: Number(row.id),
    productId: Number(row.productId),
    productName: String(row.productName),
    employeeId: row.employeeId === null || row.employeeId === undefined ? null : Number(row.employeeId),
    employeeName: row.employeeName ? String(row.employeeName) : null,
    fromStage: String(row.fromStage) as Stage,
    toStage: String(row.toStage) as Stage,
    quantity: Number(row.quantity),
    note: row.note ? String(row.note) : null,
    createdAt: String(row.createdAt)
  };
}

export type ProductInput = {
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
};

export type EmployeeInput = {
  code: string;
  fullName: string;
  phone: string | null;
  role: string;
  status: string;
  wageType: string;
  wageRate: number;
};

export type InventoryMoveInput = {
  productId: number;
  employeeId: number | null;
  fromStage: Stage;
  toStage: Stage;
  quantity: number;
  note: string | null;
};

const stageColumnMap: Record<Stage, keyof Product> = {
  cut: 'cutQuantity',
  sewing: 'sewingQuantity',
  finished: 'finishedQuantity',
  sold: 'soldQuantity'
};

export function getProducts() {
  const database = openDatabase();
  const rows = database
    .prepare(
      `SELECT
        id,
        code,
        name,
        category,
        size,
        color,
        price,
        image_url AS imageUrl,
        cut_quantity AS cutQuantity,
        sewing_quantity AS sewingQuantity,
        finished_quantity AS finishedQuantity,
        sold_quantity AS soldQuantity,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM products
      ORDER BY updated_at DESC, id DESC`
    )
    .all() as Record<string, unknown>[];

  return rows.map(mapProduct);
}

export function getEmployees() {
  const database = openDatabase();
  const rows = database
    .prepare(
      `SELECT
        id,
        code,
        full_name AS fullName,
        phone,
        role,
        status,
        wage_type AS wageType,
        wage_rate AS wageRate,
        processed_quantity AS processedQuantity,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM employees
      ORDER BY updated_at DESC, id DESC`
    )
    .all() as Record<string, unknown>[];

  return rows.map(mapEmployee);
}

export function getMovements(limit = 10) {
  const database = openDatabase();
  const rows = database
    .prepare(
      `SELECT
        movements.id,
        movements.product_id AS productId,
        products.name AS productName,
        movements.employee_id AS employeeId,
        employees.full_name AS employeeName,
        movements.from_stage AS fromStage,
        movements.to_stage AS toStage,
        movements.quantity,
        movements.note,
        movements.created_at AS createdAt
      FROM movements
      INNER JOIN products ON products.id = movements.product_id
      LEFT JOIN employees ON employees.id = movements.employee_id
      ORDER BY movements.created_at DESC, movements.id DESC
      LIMIT ?`
    )
    .all(limit) as Record<string, unknown>[];

  return rows.map(mapMovement);
}

export function getDashboardData(): DashboardData {
  const products = getProducts();
  const employees = getEmployees();
  const movements = getMovements(8);
  const lowStockProducts = products.filter((product) => product.finishedQuantity < LOW_STOCK_THRESHOLD);

  return {
    products,
    employees,
    movements,
    lowStockProducts,
    stats: {
      totalProducts: products.length,
      totalCut: products.reduce((sum, product) => sum + product.cutQuantity, 0),
      totalSewing: products.reduce((sum, product) => sum + product.sewingQuantity, 0),
      totalFinished: products.reduce((sum, product) => sum + product.finishedQuantity, 0),
      totalSold: products.reduce((sum, product) => sum + product.soldQuantity, 0),
      lowStockCount: lowStockProducts.length
    }
  };
}

export function createProduct(input: ProductInput) {
  const database = openDatabase();
  const now = timestamp();

  database
    .prepare(
      `INSERT INTO products (
        code, name, category, size, color, price, image_url,
        cut_quantity, sewing_quantity, finished_quantity, sold_quantity,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.code,
      input.name,
      input.category,
      input.size,
      input.color,
      input.price,
      input.imageUrl,
      input.cutQuantity,
      input.sewingQuantity,
      input.finishedQuantity,
      input.soldQuantity,
      now,
      now
    );
}

export function updateProduct(id: number, input: ProductInput) {
  const database = openDatabase();
  const now = timestamp();

  database
    .prepare(
      `UPDATE products SET
        code = ?,
        name = ?,
        category = ?,
        size = ?,
        color = ?,
        price = ?,
        image_url = ?,
        cut_quantity = ?,
        sewing_quantity = ?,
        finished_quantity = ?,
        sold_quantity = ?,
        updated_at = ?
      WHERE id = ?`
    )
    .run(
      input.code,
      input.name,
      input.category,
      input.size,
      input.color,
      input.price,
      input.imageUrl,
      input.cutQuantity,
      input.sewingQuantity,
      input.finishedQuantity,
      input.soldQuantity,
      now,
      id
    );
}

export function deleteProduct(id: number) {
  const database = openDatabase();
  database.prepare('DELETE FROM products WHERE id = ?').run(id);
}

export function createEmployee(input: EmployeeInput) {
  const database = openDatabase();
  const now = timestamp();

  database
    .prepare(
      `INSERT INTO employees (
        code, full_name, phone, role, status, wage_type, wage_rate,
        processed_quantity, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.code,
      input.fullName,
      input.phone,
      input.role,
      input.status,
      input.wageType,
      input.wageRate,
      0,
      now,
      now
    );
}

export function updateEmployee(id: number, input: EmployeeInput) {
  const database = openDatabase();
  const now = timestamp();

  database
    .prepare(
      `UPDATE employees SET
        code = ?,
        full_name = ?,
        phone = ?,
        role = ?,
        status = ?,
        wage_type = ?,
        wage_rate = ?,
        updated_at = ?
      WHERE id = ?`
    )
    .run(input.code, input.fullName, input.phone, input.role, input.status, input.wageType, input.wageRate, now, id);
}

export function deleteEmployee(id: number) {
  const database = openDatabase();
  database.prepare('DELETE FROM employees WHERE id = ?').run(id);
}

export function moveInventory(input: InventoryMoveInput) {
  const database = openDatabase();
  const now = timestamp();
  const fromColumn = stageColumnMap[input.fromStage];
  const toColumn = stageColumnMap[input.toStage];

  if (input.fromStage === input.toStage) {
    throw new Error('Giai đoạn đi và đến phải khác nhau.');
  }

  const product = database
    .prepare(
      `SELECT
        id,
        cut_quantity AS cutQuantity,
        sewing_quantity AS sewingQuantity,
        finished_quantity AS finishedQuantity,
        sold_quantity AS soldQuantity
      FROM products
      WHERE id = ?`
    )
    .get(input.productId) as Record<string, unknown> | undefined;

  if (!product) {
    throw new Error('Không tìm thấy sản phẩm.');
  }

  const available = Number(product[fromColumn]);
  if (available < input.quantity) {
    throw new Error('Số lượng ở giai đoạn nguồn không đủ để chuyển.');
  }

  const moveTransaction = database.transaction(() => {
    database
      .prepare(
        `UPDATE products
         SET ${String(fromColumn)} = ${String(fromColumn)} - ?,
             ${String(toColumn)} = ${String(toColumn)} + ?,
             updated_at = ?
         WHERE id = ?`
      )
      .run(input.quantity, input.quantity, now, input.productId);

    if (input.employeeId) {
      database
        .prepare(
          `UPDATE employees
           SET processed_quantity = processed_quantity + ?,
               updated_at = ?
           WHERE id = ?`
        )
        .run(input.quantity, now, input.employeeId);
    }

    database
      .prepare(
        `INSERT INTO movements (
          product_id, employee_id, from_stage, to_stage, quantity, note, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(input.productId, input.employeeId, input.fromStage, input.toStage, input.quantity, input.note, now);
  });

  moveTransaction();
}

export function formatStageLabel(stage: Stage) {
  const index = STAGES.indexOf(stage);
  if (index >= 0) {
    return stage;
  }

  return stage;
}
