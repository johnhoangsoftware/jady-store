'use client';

import { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, InputNumber, Select, Space, Tag, Typography, Steps, Row, Col, message, Spin, Breadcrumb } from 'antd';
import { SwapOutlined, CheckCircleOutlined, LoadingOutlined, ScissorOutlined, ShoppingOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

import { STAGE_META, STAGES } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import type { Movement, Product } from '@/lib/types';
import AdminLayout from '@/components/AdminLayout';

const { Title, Text } = Typography;
const { Option } = Select;

const STAGE_ICONS: Record<string, React.ReactNode> = {
  cut: <ScissorOutlined />,
  sewing: <LoadingOutlined />,
  finished: <CheckCircleOutlined />,
  sold: <ShoppingOutlined />,
};

const STAGE_COLORS: Record<string, string> = {
  cut: 'blue',
  sewing: 'orange',
  finished: 'green',
  sold: 'purple',
};

interface ProductionData {
  products: Product[];
  employees: { id: number; code: string; fullName: string }[];
  movements: Movement[];
}

export default function ProductionPage() {
  const [data, setData] = useState<ProductionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/production');
      const json = await res.json();
      setData(json);
    } catch (error) {
      console.error('Failed to fetch production data:', error);
      message.error('Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });

      const res = await fetch('/api/production', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        message.success('Chuyển trạng thái thành công');
        setIsModalOpen(false);
        fetchData();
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

  const columns: ColumnsType<Movement> = [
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
      render: (_: unknown, record: Movement) => (
        <Space>
          <Tag color={STAGE_COLORS[record.fromStage]} icon={STAGE_ICONS[record.fromStage]}>
            {STAGE_META[record.fromStage].label}
          </Tag>
          <span style={{ color: '#999' }}>→</span>
          <Tag color={STAGE_COLORS[record.toStage]} icon={STAGE_ICONS[record.toStage]}>
            {STAGE_META[record.toStage].label}
          </Tag>
        </Space>
      ),
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      align: 'center',
      render: (val: number) => <Text strong>{val}</Text>,
    },
    {
      title: 'Nhân viên',
      dataIndex: 'employeeName',
      key: 'employeeName',
      width: 150,
      render: (val: string | null) => val || <Text type="secondary">-</Text>,
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      key: 'note',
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
        <Card>Không thể tải dữ liệu</Card>
      </AdminLayout>
    );
  }

  const { products, employees, movements } = data;

  return (
    <AdminLayout>
      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <Breadcrumb
          items={[
            { title: 'Dashboard', href: '/' },
            { title: 'Sản xuất' },
          ]}
          style={{ marginBottom: 8 }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>Quản lý sản xuất</Title>
            <Text type="secondary">Theo dõi quy trình từ cắt vải đến bán hàng</Text>
          </div>
          <Button type="primary" icon={<SwapOutlined />} onClick={() => {
            form.resetFields();
            setIsModalOpen(true);
          }}>
            Chuyển trạng thái
          </Button>
        </div>
      </div>

      {/* Process Steps */}
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Title level={5} style={{ marginBottom: 16 }}>Quy trình sản xuất</Title>
        <Steps
          current={4}
          items={STAGES.map((stage) => ({
            title: STAGE_META[stage].label,
            description: STAGE_META[stage].description,
            icon: STAGE_ICONS[stage],
          }))}
        />
      </Card>

      {/* Stage Stats */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {STAGES.map((stage) => {
          const totalQuantity = products.reduce((sum, product) => {
            const stageColumn: Record<string, keyof Product> = {
              cut: 'cutQuantity',
              sewing: 'sewingQuantity',
              finished: 'finishedQuantity',
              sold: 'soldQuantity',
            };
            return sum + product[stageColumn[stage]];
          }, 0);

          return (
            <Col xs={24} sm={12} md={6} key={stage}>
              <Card bordered={false}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: `rgba(${stage === 'cut' ? '24,144,255' : stage === 'sewing' ? '250,140,22' : stage === 'finished' ? '82,196,26' : '114,46,209'}, 0.1)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Tag color={STAGE_COLORS[stage]} style={{ border: 0, fontSize: 18, padding: '4px 8px' }}>
                      {STAGE_ICONS[stage]}
                    </Tag>
                  </div>
                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>{STAGE_META[stage].label}</Text>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>{totalQuantity}</div>
                  </div>
                </div>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Table */}
      <Card
        bordered={false}
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchData}>
            Làm mới
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={movements}
          rowKey="id"
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `Tổng ${total} phiếu` }}
          size="middle"
          locale={{ emptyText: 'Chưa có lịch sử chuyển trạng thái' }}
        />
      </Card>

      {/* Modal */}
      <Modal
        title={
          <div>
            <SwapOutlined /> Chuyển trạng thái sản phẩm
          </div>
        }
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText="Xác nhận chuyển"
        cancelText="Hủy"
        confirmLoading={submitting}
        width={500}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
          <Form.Item label="Sản phẩm" name="productId" rules={[{ required: true, message: 'Vui lòng chọn sản phẩm' }]}>
            <Select placeholder="Chọn sản phẩm" showSearch>
              {products.map((product) => (
                <Option key={product.id} value={product.id}>
                  {product.code} - {product.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Giai đoạn nguồn" name="fromStage" rules={[{ required: true }]}>
                <Select placeholder="Chọn giai đoạn nguồn">
                  {STAGES.map((stage) => (
                    <Option key={stage} value={stage}>
                      {STAGE_META[stage].label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Giai đoạn đích" name="toStage" rules={[{ required: true }]}>
                <Select placeholder="Chọn giai đoạn đích">
                  {STAGES.map((stage) => (
                    <Option key={stage} value={stage}>
                      {STAGE_META[stage].label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Số lượng chuyển" name="quantity" rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}>
            <InputNumber min={1} style={{ width: '100%' }} placeholder="Nhập số lượng" />
          </Form.Item>

          <Form.Item label="Nhân công phụ trách" name="employeeId">
            <Select placeholder="Chọn nhân công (không bắt buộc)" allowClear>
              {employees.map((employee) => (
                <Option key={employee.id} value={employee.id}>
                  {employee.code} - {employee.fullName}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item label="Ghi chú" name="note">
            <Input.TextArea placeholder="Ví dụ: Chuyển từ cắt sang may" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </AdminLayout>
  );
}
