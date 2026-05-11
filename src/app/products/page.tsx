'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Card, Table, Button, Modal, Form, Input, InputNumber, Select, Space,
  Popconfirm, Tag, Typography, message, Spin, Breadcrumb, Row, Col, Collapse, Badge
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  ReloadOutlined, DownOutlined, AppstoreOutlined, ShoppingOutlined, FileTextOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

import { LOW_STOCK_THRESHOLD } from '@/lib/constants';
import { formatCurrency } from '@/lib/format';
import type { Product } from '@/lib/types';
import AdminLayout from '@/components/AdminLayout';

const { Title, Text } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

const CATEGORIES = ['Áo thun', 'Hoodie', 'Quần jean', 'Sơ mi', 'Áo khoác', 'Váy', 'Khác'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const COLORS = ['Trắng', 'Đen', 'Xanh navy', 'Đỏ', 'Xám', 'Beige', 'Hồng', 'Khác'];

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProductGroup {
  name: string;
  category: string;
  code: string;
  baseId: number;
  price: number;
  imageUrl: string | null;
  variants: Product[];
  totalFinished: number;
  totalSold: number;
  totalCut: number;
  totalSewing: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildGroups(products: Product[]): ProductGroup[] {
  const map = new Map<string, ProductGroup>();

  for (const p of products) {
    const key = p.name;
    if (!map.has(key)) {
      map.set(key, {
        name: p.name,
        category: p.category,
        code: p.code,
        baseId: p.id,
        price: p.price,
        imageUrl: p.imageUrl,
        variants: [],
        totalCut: 0,
        totalSewing: 0,
        totalFinished: 0,
        totalSold: 0,
      });
    }
    const g = map.get(key)!;
    g.variants.push(p);
    g.totalCut += p.cutQuantity;
    g.totalSewing += p.sewingQuantity;
    g.totalFinished += p.finishedQuantity;
    g.totalSold += p.soldQuantity;
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  // Modal states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ProductGroup | null>(null);
  const [isVariantModalOpen, setIsVariantModalOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState<Product | null>(null);
  const [variantGroup, setVariantGroup] = useState<ProductGroup | null>(null);

  const [productForm] = Form.useForm();
  const [variantForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      message.error('Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const groups = useMemo(() => buildGroups(products), [products]);

  const filteredGroups = useMemo(() => {
    if (!searchText.trim()) return groups;
    const q = searchText.toLowerCase();
    return groups.filter(g =>
      g.name.toLowerCase().includes(q) ||
      g.code.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q)
    );
  }, [groups, searchText]);

  // ── Product base modal ───────────────────────────────────────────────────

  const handleOpenCreateProduct = () => {
    setEditingGroup(null);
    productForm.resetFields();
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (group: ProductGroup) => {
    setEditingGroup(group);
    productForm.setFieldsValue({
      code: group.code,
      name: group.name,
      category: group.category,
      price: group.price,
      imageUrl: group.imageUrl || '',
    });
    setIsProductModalOpen(true);
  };

  const handleDeleteProductGroup = async (group: ProductGroup) => {
    try {
      // delete all variants
      const deletePromises = group.variants.map(v =>
        fetch(`/api/products?id=${v.id}`, { method: 'DELETE' })
      );
      await Promise.all(deletePromises);
      message.success('Xóa sản phẩm thành công');
      fetchProducts();
    } catch (error) {
      console.error('Delete failed:', error);
      message.error('Xóa thất bại');
    }
  };

  const handleSubmitProduct = async () => {
    try {
      await productForm.validateFields();
    } catch {
      message.error('Vui lòng điền đầy đủ các trường bắt buộc');
      return;
    }

    try {
      setSubmitting(true);

      const isEdit = !!editingGroup;
      const values = productForm.getFieldsValue(true);

      if (isEdit) {
        const updatePromises = editingGroup.variants.map(v =>
          fetch('/api/products', {
            method: 'PUT',
            body: new URLSearchParams({
              id: String(v.id),
              code: values.code,
              name: values.name,
              category: values.category,
              size: v.size,
              color: v.color,
              price: String(values.price ?? 0),
              imageUrl: values.imageUrl || '',
              cutQuantity: String(v.cutQuantity),
              sewingQuantity: String(v.sewingQuantity),
              finishedQuantity: String(v.finishedQuantity),
              soldQuantity: String(v.soldQuantity),
            }),
          })
        );
        const results = await Promise.all(updatePromises);
        if (results.every(r => r.ok)) {
          message.success('Cập nhật sản phẩm thành công');
          setIsProductModalOpen(false);
          fetchProducts();
          return;
        }
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          body: new URLSearchParams({
            code: values.code,
            name: values.name,
            category: values.category,
            size: values.size || 'M',
            color: values.color || 'Trắng',
            price: String(values.price ?? 0),
            imageUrl: values.imageUrl || '',
            cutQuantity: String(values.cutQuantity ?? 0),
            sewingQuantity: String(values.sewingQuantity ?? 0),
            finishedQuantity: String(values.finishedQuantity ?? 0),
            soldQuantity: String(values.soldQuantity ?? 0),
          }),
        });

        if (res.ok) {
          message.success('Tạo sản phẩm thành công');
          setIsProductModalOpen(false);
          fetchProducts();
          return;
        }
      }
      throw new Error('API error');
    } catch (error) {
      console.error('Submit failed:', error);
      message.error('Thao tác thất bại. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Variant modal ────────────────────────────────────────────────────────

  const handleOpenCreateVariant = (group: ProductGroup) => {
    setVariantGroup(group);
    setEditingVariant(null);
    variantForm.resetFields();
    // Pre-fill with group base info
    variantForm.setFieldsValue({
      name: group.name,
      category: group.category,
      code: group.code,
      price: group.price,
    });
    setIsVariantModalOpen(true);
  };

  const handleOpenEditVariant = (variant: Product) => {
    setVariantGroup(null);
    setEditingVariant(variant);
    variantForm.setFieldsValue({
      code: variant.code,
      name: variant.name,
      category: variant.category,
      size: variant.size,
      color: variant.color,
      price: variant.price,
      cutQuantity: variant.cutQuantity,
      sewingQuantity: variant.sewingQuantity,
      finishedQuantity: variant.finishedQuantity,
      soldQuantity: variant.soldQuantity,
    });
    setIsVariantModalOpen(true);
  };

  const handleSubmitVariant = async () => {
    try {
      const values = await variantForm.validateFields();
    } catch (err) {
      message.error('Vui lòng điền đầy đủ các trường bắt buộc (mã, tên, loại, size, màu)');
      return;
    }

    try {
      setSubmitting(true);

      const isEdit = !!editingVariant;
      const params: Record<string, string> = {
        code: variantForm.getFieldValue('code'),
        name: variantForm.getFieldValue('name'),
        category: variantForm.getFieldValue('category'),
        size: variantForm.getFieldValue('size'),
        color: variantForm.getFieldValue('color'),
        price: String(variantForm.getFieldValue('price') ?? 0),
        imageUrl: variantForm.getFieldValue('imageUrl') || '',
        cutQuantity: String(variantForm.getFieldValue('cutQuantity') ?? 0),
        sewingQuantity: String(variantForm.getFieldValue('sewingQuantity') ?? 0),
        finishedQuantity: String(variantForm.getFieldValue('finishedQuantity') ?? 0),
        soldQuantity: String(variantForm.getFieldValue('soldQuantity') ?? 0),
      };

      if (isEdit) {
        params.id = String(editingVariant.id);
      }

      const res = await fetch('/api/products', {
        method: isEdit ? 'PUT' : 'POST',
        body: new URLSearchParams(params),
      });

      if (res.ok) {
        message.success(isEdit ? 'Cập nhật biến thể thành công' : 'Thêm biến thể thành công');
        setIsVariantModalOpen(false);
        fetchProducts();
      } else {
        throw new Error('API error');
      }
    } catch (error) {
      console.error('Submit failed:', error);
      message.error('Thao tác thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteVariant = async (variant: Product) => {
    try {
      const res = await fetch(`/api/products?id=${variant.id}`, { method: 'DELETE' });
      if (res.ok) {
        message.success('Xóa biến thể thành công');
        fetchProducts();
      } else {
        throw new Error('Delete failed');
      }
    } catch (error) {
      console.error('Delete failed:', error);
      message.error('Xóa thất bại');
    }
  };

  // ── Variant table columns ────────────────────────────────────────────────

  const variantColumns: ColumnsType<Product> = [
    {
      title: 'Màu',
      dataIndex: 'color',
      key: 'color',
      width: 110,
      render: (color: string) => <Tag color="blue">{color}</Tag>,
    },
    {
      title: 'Size',
      dataIndex: 'size',
      key: 'size',
      width: 70,
      align: 'center',
      render: (size: string) => <Tag>{size}</Tag>,
    },
    {
      title: 'Đã cắt',
      dataIndex: 'cutQuantity',
      key: 'cutQuantity',
      width: 80,
      align: 'center',
      render: (val: number) => <Tag color="blue">{val}</Tag>,
    },
    {
      title: 'Đang may',
      dataIndex: 'sewingQuantity',
      key: 'sewingQuantity',
      width: 85,
      align: 'center',
      render: (val: number) => <Tag color="orange">{val}</Tag>,
    },
    {
      title: 'Thành phẩm',
      dataIndex: 'finishedQuantity',
      key: 'finishedQuantity',
      width: 95,
      align: 'center',
      render: (val: number) => (
        <Tag color={val < LOW_STOCK_THRESHOLD ? 'red' : 'green'}>{val}</Tag>
      ),
    },
    {
      title: 'Đã bán',
      dataIndex: 'soldQuantity',
      key: 'soldQuantity',
      width: 80,
      align: 'center',
      render: (val: number) => <Tag color="purple">{val}</Tag>,
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      width: 125,
      align: 'right',
      render: (price: number) => <Text strong>{formatCurrency(price)}</Text>,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 100,
      render: (_: unknown, record: Product) =>
        record.finishedQuantity < LOW_STOCK_THRESHOLD
          ? <Tag color="error">Sắp hết</Tag>
          : <Tag color="success">Ổn định</Tag>,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 140,
      fixed: 'right',
      render: (_: unknown, record: Product) => (
        <Space size={4}>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleOpenEditVariant(record)}
            style={{ padding: '0 4px' }}
          />
          <Popconfirm
            title="Xóa biến thể"
            description="Bạn có chắc muốn xóa?"
            onConfirm={() => handleDeleteVariant(record)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              style={{ padding: '0 4px' }}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // ─── Render ──────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ textAlign: 'center', padding: 100 }}>
          <Spin size="large" />
        </div>
      </AdminLayout>
    );
  }

  const totalVariants = groups.reduce((sum, g) => sum + g.variants.length, 0);
  const totalStock = groups.reduce((s, g) => s + g.totalFinished, 0);
  const lowStockGroups = groups.filter(g => g.totalFinished < LOW_STOCK_THRESHOLD).length;

  return (
    <AdminLayout>
      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <Breadcrumb
          items={[
            { title: 'Dashboard', href: '/' },
            { title: 'Sản phẩm' },
          ]}
          style={{ marginBottom: 8 }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>Quản lý sản phẩm</Title>
            <Text type="secondary">
              {filteredGroups.length} sản phẩm • {totalVariants} biến thể
            </Text>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreateProduct}>
            Thêm sản phẩm
          </Button>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ height: 90 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Tổng biến thể</Text>
                <div style={{ fontSize: 26, fontWeight: 700, color: '#134e4a' }}>{totalVariants}</div>
              </div>
              <Tag color="teal" style={{ padding: '6px 14px', fontSize: 15 }}>SKU</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ height: 90 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Tổng thành phẩm</Text>
                <div style={{ fontSize: 26, fontWeight: 700, color: '#52c41a' }}>{totalStock}</div>
              </div>
              <Tag color="green" style={{ padding: '6px 14px', fontSize: 15 }}>Stock</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ height: 90 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Sắp hết hàng</Text>
                <div style={{ fontSize: 26, fontWeight: 700, color: '#ff4d4f' }}>{lowStockGroups}</div>
              </div>
              <Tag color="red" style={{ padding: '6px 14px', fontSize: 15 }}>Alert</Tag>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Search */}
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={16} md={20}>
            <Input
              placeholder="Tìm kiếm theo tên, mã, loại sản phẩm..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={4}>
            <Button icon={<ReloadOutlined />} onClick={fetchProducts} block>
              Làm mới
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Product Groups */}
      <Card bordered={false}>
        {filteredGroups.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>
            <ShoppingOutlined style={{ fontSize: 48, marginBottom: 16, display: 'block' }} />
            <Text type="secondary" style={{ fontSize: 16 }}>Chưa có sản phẩm nào</Text>
            <br />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleOpenCreateProduct}
              style={{ marginTop: 16 }}
            >
              Thêm sản phẩm đầu tiên
            </Button>
          </div>
        ) : (
          <Collapse
            ghost
            expandIcon={({ isActive }) => <DownOutlined rotate={isActive ? 180 : 0} />}
            style={{ background: 'transparent' }}
          >
            {filteredGroups.map((group) => (
              <Panel
                key={group.name}
                header={
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      paddingRight: 8,
                    }}
                  >
                    {/* Left: info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div>
                        <Text strong style={{ fontSize: 15 }}>{group.name}</Text>
                        <br />
                        <Space size={4}>
                          <Tag>{group.category}</Tag>
                          <Text type="secondary" style={{ fontSize: 12 }}>{group.code}</Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>•</Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {group.variants.length} biến thể
                          </Text>
                        </Space>
                      </div>
                    </div>

                    {/* Right: stats + actions */}
                    <Space size={16} onClick={e => e.stopPropagation()}>
                      {/* Mini stats */}
                      <Space size={8}>
                        <Badge
                          count={group.totalFinished}
                          showZero
                          style={{ backgroundColor: group.totalFinished < LOW_STOCK_THRESHOLD ? '#ff4d4f' : '#52c41a' }}
                        />
                        <Text strong style={{ fontSize: 16, color: '#134e4a' }}>
                          {formatCurrency(group.price)}
                        </Text>
                      </Space>

                      {/* Action buttons */}
                      <Button
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={(e) => { e.stopPropagation(); handleOpenCreateVariant(group); }}
                      >
                        Thêm biến thể
                      </Button>
                      <Button
                        size="small"
                        icon={<EditOutlined />}
                        onClick={(e) => { e.stopPropagation(); handleOpenEditProduct(group); }}
                      >
                        Sửa
                      </Button>
                      <Popconfirm
                        title="Xóa sản phẩm"
                        description={`Xóa "${group.name}" và tất cả biến thể?`}
                        onConfirm={() => handleDeleteProductGroup(group)}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                      >
                        <Button
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={e => e.stopPropagation()}
                        />
                      </Popconfirm>
                    </Space>
                  </div>
                }
              >
                {/* Group summary strip */}
                <Row gutter={16} style={{ marginBottom: 12, marginLeft: 4 }}>
                  {[
                    { label: 'Đã cắt', val: group.totalCut, color: '#1890ff' },
                    { label: 'Đang may', val: group.totalSewing, color: '#fa8c16' },
                    { label: 'Thành phẩm', val: group.totalFinished, color: '#52c41a' },
                    { label: 'Đã bán', val: group.totalSold, color: '#722ed1' },
                  ].map(({ label, val, color }) => (
                    <Col key={label} xs={12} sm={6}>
                      <div style={{ background: '#fafafa', borderRadius: 6, padding: '8px 12px', textAlign: 'center' }}>
                        <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>{label}</Text>
                        <Text strong style={{ fontSize: 18, color }}>{val}</Text>
                      </div>
                    </Col>
                  ))}
                </Row>

                <Table
                  columns={variantColumns}
                  dataSource={group.variants}
                  rowKey="id"
                  pagination={false}
                  size="small"
                  scroll={{ x: 900 }}
                  locale={{ emptyText: 'Chưa có biến thể nào' }}
                />
              </Panel>
            ))}
          </Collapse>
        )}
      </Card>

      {/* ── Product Base Modal ── */}
      <Modal
        title={
          <Space>
            <FileTextOutlined />
            {editingGroup ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
          </Space>
        }
        open={isProductModalOpen}
        onOk={handleSubmitProduct}
        onCancel={() => setIsProductModalOpen(false)}
        okText={editingGroup ? 'Cập nhật' : 'Tạo mới'}
        cancelText="Hủy"
        confirmLoading={submitting}
        width={600}
        destroyOnClose
      >
        <Form form={productForm} layout="vertical" style={{ marginTop: 20 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Mã sản phẩm"
                name="code"
                rules={[{ required: true, message: 'Vui lòng nhập mã' }]}
              >
                <Input placeholder="SP-001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Tên sản phẩm"
                name="name"
                rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
              >
                <Input placeholder="Áo thun basic cotton" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Loại"
                name="category"
                rules={[{ required: true, message: 'Vui lòng chọn loại' }]}
              >
                <Select placeholder="Chọn loại">
                  {CATEGORIES.map(cat => <Option key={cat} value={cat}>{cat}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Giá bán (VNĐ)"
                name="price"
                rules={[{ required: true, message: 'Vui lòng nhập giá' }]}
              >
                <InputNumber min={0} step={1000} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Hình ảnh (URL)" name="imageUrl">
            <Input placeholder="https://..." />
          </Form.Item>

          {/* Only show variant creation fields when creating new product */}
          {!editingGroup && (
            <>
              <Title level={5} style={{ marginTop: 8 }}>
                Biến thể đầu tiên
              </Title>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Màu sắc" name="color" initialValue="Trắng">
                    <Select>
                      {COLORS.map(c => <Option key={c} value={c}>{c}</Option>)}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Size" name="size" initialValue="M">
                    <Select>
                      {SIZES.map(s => <Option key={s} value={s}>{s}</Option>)}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                {[
                  { name: 'cutQuantity', label: 'Đã cắt' },
                  { name: 'sewingQuantity', label: 'Đang may' },
                  { name: 'finishedQuantity', label: 'Thành phẩm' },
                  { name: 'soldQuantity', label: 'Đã bán' },
                ].map(f => (
                  <Col key={f.name} span={6}>
                    <Form.Item label={f.label} name={f.name} initialValue={0}>
                      <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                ))}
              </Row>
            </>
          )}

          {editingGroup && (
            <div style={{
              background: '#fffbe6',
              border: '1px solid #ffe58f',
              borderRadius: 6,
              padding: '12px 16px',
              fontSize: 13,
              color: '#ad6800',
            }}>
              Cập nhật sẽ áp dụng cho tất cả {editingGroup.variants.length} biến thể của sản phẩm này.
            </div>
          )}
        </Form>
      </Modal>

      {/* ── Variant Modal ── */}
      <Modal
        title={
          <Space>
            <AppstoreOutlined />
            {editingVariant ? 'Chỉnh sửa biến thể' : 'Thêm biến thể mới'}
          </Space>
        }
        open={isVariantModalOpen}
        onOk={handleSubmitVariant}
        onCancel={() => setIsVariantModalOpen(false)}
        okText={editingVariant ? 'Cập nhật' : 'Thêm'}
        cancelText="Hủy"
        confirmLoading={submitting}
        width={600}
        destroyOnClose
      >
        <Form form={variantForm} layout="vertical" style={{ marginTop: 20 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Mã sản phẩm"
                name="code"
                rules={[{ required: true, message: 'Vui lòng nhập mã' }]}
              >
                <Input placeholder="SP-001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Tên sản phẩm"
                name="name"
                rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
              >
                <Input placeholder="Áo thun basic cotton" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="Loại"
                name="category"
                rules={[{ required: true, message: 'Vui lòng chọn loại' }]}
              >
                <Select placeholder="Chọn loại">
                  {CATEGORIES.map(cat => <Option key={cat} value={cat}>{cat}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Size"
                name="size"
                rules={[{ required: true, message: 'Vui lòng chọn size' }]}
              >
                <Select placeholder="Size">
                  {SIZES.map(s => <Option key={s} value={s}>{s}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="Màu sắc"
                name="color"
                rules={[{ required: true, message: 'Vui lòng chọn màu' }]}
              >
                <Select placeholder="Màu">
                  {COLORS.map(c => <Option key={c} value={c}>{c}</Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Giá bán (VNĐ)"
                name="price"
                rules={[{ required: true, message: 'Vui lòng nhập giá' }]}
              >
                <InputNumber min={0} step={1000} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Hình ảnh (URL)" name="imageUrl">
                <Input placeholder="https://..." />
              </Form.Item>
            </Col>
          </Row>

          <Title level={5} style={{ marginTop: 8 }}>Số lượng theo giai đoạn</Title>
          <Row gutter={16}>
            {[
              { name: 'cutQuantity', label: 'Đã cắt' },
              { name: 'sewingQuantity', label: 'Đang may' },
              { name: 'finishedQuantity', label: 'Thành phẩm' },
              { name: 'soldQuantity', label: 'Đã bán' },
            ].map(f => (
              <Col key={f.name} span={6}>
                <Form.Item label={f.label} name={f.name} initialValue={0}>
                  <InputNumber min={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            ))}
          </Row>
        </Form>
      </Modal>
    </AdminLayout>
  );
}
