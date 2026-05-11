'use client';

import { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Alert, Typography, Spin, Breadcrumb, FloatButton } from 'antd';
import {
  ShoppingOutlined,
  ScissorOutlined,
  LoadingOutlined,
  CheckCircleOutlined,
  DollarOutlined,
  WarningOutlined,
  ReloadOutlined,
  ArrowUpOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

import { LOW_STOCK_THRESHOLD } from '@/lib/constants';
import { formatCurrency, formatDateTime } from '@/lib/format';
import type { Product, Movement, DashboardData } from '@/lib/types';
import AdminLayout from '@/components/AdminLayout';

const { Title, Text } = Typography;

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard');
      const json = await res.json();
      setData(json);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const productColumns: ColumnsType<Product> = [
    {
      title: 'Sản phẩm',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Product) => (
        <div>
          <Text strong>{name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>{record.code}</Text>
        </div>
      ),
    },
    {
      title: 'Phân loại',
      key: 'category',
      render: (_: unknown, record: Product) => (
        <>
          <Tag>{record.category}</Tag>
          <Tag>Size {record.size}</Tag>
          <Tag>{record.color}</Tag>
        </>
      ),
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => <Text strong>{formatCurrency(price)}</Text>,
    },
    {
      title: 'Đã cắt',
      dataIndex: 'cutQuantity',
      key: 'cutQuantity',
      align: 'center',
      render: (val: number) => <Tag color="blue">{val}</Tag>,
    },
    {
      title: 'Đang may',
      dataIndex: 'sewingQuantity',
      key: 'sewingQuantity',
      align: 'center',
      render: (val: number) => <Tag color="orange">{val}</Tag>,
    },
    {
      title: 'Thành phẩm',
      dataIndex: 'finishedQuantity',
      key: 'finishedQuantity',
      align: 'center',
      render: (val: number) => (
        <Tag color={val < LOW_STOCK_THRESHOLD ? 'red' : 'green'}>
          {val}
        </Tag>
      ),
    },
    {
      title: 'Đã bán',
      dataIndex: 'soldQuantity',
      key: 'soldQuantity',
      align: 'center',
      render: (val: number) => <Tag color="purple">{val}</Tag>,
    },
  ];

  const movementColumns: ColumnsType<Movement> = [
    {
      title: 'Thời gian',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val: string) => <Text type="secondary">{formatDateTime(val)}</Text>,
    },
    {
      title: 'Sản phẩm',
      dataIndex: 'productName',
      key: 'productName',
      render: (name: string) => <Text strong>{name}</Text>,
    },
    {
      title: 'Luồng sản xuất',
      key: 'flow',
      render: (_: unknown, record: Movement) => {
        const stageConfig: Record<string, { label: string; color: string }> = {
          cut: { label: 'Đã cắt', color: 'blue' },
          sewing: { label: 'Đang may', color: 'orange' },
          finished: { label: 'Thành phẩm', color: 'green' },
          sold: { label: 'Đã bán', color: 'purple' },
        };
        return (
          <Space>
            <Tag color={stageConfig[record.fromStage]?.color}>
              {stageConfig[record.fromStage]?.label}
            </Tag>
            <span style={{ color: '#999' }}>→</span>
            <Tag color={stageConfig[record.toStage]?.color}>
              {stageConfig[record.toStage]?.label}
            </Tag>
          </Space>
        );
      },
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center',
      render: (val: number) => <Text strong>{val}</Text>,
    },
    {
      title: 'Nhân viên',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (val: string | null) => val || <Text type="secondary">-</Text>,
    },
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ textAlign: 'center', padding: 100 }}>
          <Spin size="large" />
        </div>
      </AdminLayout>
    );
  }

  if (!data) {
    return (
      <AdminLayout>
        <Alert message="Không thể tải dữ liệu" type="error" />
      </AdminLayout>
    );
  }

  const { products, movements, stats, lowStockProducts } = data;

  return (
    <AdminLayout>
      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <Breadcrumb
          items={[
            { title: 'Dashboard' },
          ]}
          style={{ marginBottom: 8 }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>Tổng quan hệ thống</Title>
            <Text type="secondary">Xem nhanh tình trạng kho hàng và sản xuất</Text>
          </div>
        </div>
      </div>

      {/* Alert */}
      {lowStockProducts.length > 0 && (
        <Alert
          message={`Cảnh báo: ${lowStockProducts.length} sản phẩm sắp hết hàng`}
          description={`Các sản phẩm có số lượng thành phẩm dưới ${LOW_STOCK_THRESHOLD} cần được bổ sung.`}
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: 24 }}
          action={
            <a href="/products">Xem ngay</a>
          }
        />
      )}

      {/* Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Card bordered={false} style={{ height: 120 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>Tổng sản phẩm</Text>
                <div style={{ fontSize: 32, fontWeight: 700, color: '#134e4a', marginTop: 4 }}>
                  {stats.totalProducts}
                </div>
                <Text type="secondary" style={{ fontSize: 11 }}>Danh mục đang quản lý</Text>
              </div>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 12,
                  background: 'rgba(19, 78, 74, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ShoppingOutlined style={{ fontSize: 28, color: '#134e4a' }} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={6}>
          <Card bordered={false} style={{ height: 120 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>Hàng đã cắt</Text>
                <div style={{ fontSize: 32, fontWeight: 700, color: '#1890ff', marginTop: 4 }}>
                  {stats.totalCut}
                </div>
                <Text type="secondary" style={{ fontSize: 11 }}>Giai đoạn chuẩn bị</Text>
              </div>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 12,
                  background: 'rgba(24, 144, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ScissorOutlined style={{ fontSize: 28, color: '#1890ff' }} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={6}>
          <Card bordered={false} style={{ height: 120 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>Hàng đang may</Text>
                <div style={{ fontSize: 32, fontWeight: 700, color: '#fa8c16', marginTop: 4 }}>
                  {stats.totalSewing}
                </div>
                <Text type="secondary" style={{ fontSize: 11 }}>Đang gia công</Text>
              </div>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 12,
                  background: 'rgba(250, 140, 22, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LoadingOutlined style={{ fontSize: 28, color: '#fa8c16' }} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} md={8} lg={6}>
          <Card bordered={false} style={{ height: 120 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>Thành phẩm</Text>
                <div style={{ fontSize: 32, fontWeight: 700, color: '#52c41a', marginTop: 4 }}>
                  {stats.totalFinished}
                </div>
                <Text type="secondary" style={{ fontSize: 11 }}>Sẵn sàng bán</Text>
              </div>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 12,
                  background: 'rgba(82, 196, 26, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CheckCircleOutlined style={{ fontSize: 28, color: '#52c41a' }} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Tables */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title="Danh sách sản phẩm"
            bordered={false}
            extra={<a href="/products">Xem tất cả</a>}
          >
            <Table
              columns={productColumns}
              dataSource={products}
              rowKey="id"
              pagination={false}
              size="small"
              rowClassName={(record: Product) =>
                record.finishedQuantity < LOW_STOCK_THRESHOLD ? 'low-stock-row' : ''
              }
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="Sản phẩm sắp hết"
            bordered={false}
            extra={<a href="/products">Xem tất cả</a>}
          >
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  style={{
                    padding: 12,
                    marginBottom: 8,
                    background: '#fff2f0',
                    borderRadius: 8,
                    border: '1px solid #ffccc7',
                  }}
                >
                  <Text strong style={{ display: 'block' }}>{product.name}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {product.code} • Size {product.size} • {product.color}
                  </Text>
                  <br />
                  <Tag color="red" style={{ marginTop: 4 }}>
                    Còn {product.finishedQuantity} thành phẩm
                  </Tag>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: 24, color: '#52c41a' }}>
                <CheckCircleOutlined style={{ fontSize: 32 }} />
                <br />
                <Text>Tất cả sản phẩm đều ổn định</Text>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      {/* Recent Activity */}
      <Card
        title="Hoạt động gần đây"
        bordered={false}
        style={{ marginTop: 16 }}
        extra={<a href="/production">Xem tất cả</a>}
      >
        <Table
          columns={movementColumns}
          dataSource={movements}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      {/* Floating Action */}
      <FloatButton.Group shape="circle" style={{ right: 24, bottom: 24 }}>
        <FloatButton icon={<ReloadOutlined />} onClick={fetchData} tooltip="Làm mới" />
        <FloatButton.BackTop icon={<ArrowUpOutlined />} tooltip="Lên đầu" />
      </FloatButton.Group>
    </AdminLayout>
  );
}

function Space({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{children}</div>;
}
