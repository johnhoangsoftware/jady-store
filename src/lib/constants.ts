export const STAGES = ['cut', 'sewing', 'finished', 'sold'] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_META: Record<Stage, { label: string; description: string }> = {
  cut: {
    label: 'Đã cắt',
    description: 'Nguyên liệu đã chuẩn bị và cắt xong'
  },
  sewing: {
    label: 'Đang may',
    description: 'Sản phẩm đang được gia công'
  },
  finished: {
    label: 'Thành phẩm',
    description: 'Sản phẩm đã hoàn thiện và sẵn sàng bán'
  },
  sold: {
    label: 'Đã bán',
    description: 'Sản phẩm đã xuất kho'
  }
};

export const WAGE_TYPES = ['PER_PRODUCT', 'PER_DAY'] as const;
export type WageType = (typeof WAGE_TYPES)[number];

export const EMPLOYEE_STATUSES = ['Đang làm', 'Tạm nghỉ', 'Nghỉ việc'] as const;

export const LOW_STOCK_THRESHOLD = 10;
