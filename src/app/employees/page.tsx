'use client';

import { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, InputNumber, Select, Space, Popconfirm, Tag, Typography, message, Spin, Breadcrumb, Row, Col } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, TeamOutlined, ReloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

import { formatCurrency, formatInteger } from '@/lib/format';
import type { Employee } from '@/lib/types';
import AdminLayout from '@/components/AdminLayout';

const { Title, Text } = Typography;
const { Option } = Select;

const ROLES = ['Tổ trưởng may', 'Nhân viên cắt', 'Nhân viên may', 'Kiểm kho', 'Đóng gói', 'Khác'];
const STATUSES = ['Đang làm', 'Tạm nghỉ', 'Nghỉ việc'];

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('/api/employees');
      const data = await res.json();
      setEmployees(data);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
      message.error('Lỗi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(e =>
    e.fullName.toLowerCase().includes(searchText.toLowerCase()) ||
    e.code.toLowerCase().includes(searchText.toLowerCase()) ||
    e.role.toLowerCase().includes(searchText.toLowerCase())
  );

  const totalProcessed = employees.reduce((sum, emp) => sum + emp.processedQuantity, 0);
  const activeEmployees = employees.filter((emp) => emp.status === 'Đang làm').length;
  const totalWage = employees.reduce((sum, emp) => {
    return sum + (emp.wageType === 'PER_PRODUCT'
      ? emp.processedQuantity * emp.wageRate
      : emp.wageRate);
  }, 0);

  const handleOpenCreate = () => {
    setEditingEmployee(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    form.setFieldsValue({
      code: employee.code,
      fullName: employee.fullName,
      phone: employee.phone || '',
      role: employee.role,
      status: employee.status,
      wageType: employee.wageType,
      wageRate: employee.wageRate,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const endpoint = editingEmployee ? '/api/employees' : '/api/employees';
      const method = editingEmployee ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        body: new URLSearchParams(values as Record<string, string>),
      });

      if (res.ok) {
        message.success(editingEmployee ? 'Cập nhật nhân viên thành công' : 'Thêm nhân viên thành công');
        setIsModalOpen(false);
        fetchEmployees();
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

  const handleDelete = async (employee: Employee) => {
    try {
      const res = await fetch(`/api/employees?id=${employee.id}`, { method: 'DELETE' });
      if (res.ok) {
        message.success('Xóa nhân viên thành công');
        fetchEmployees();
      } else {
        throw new Error('Delete failed');
      }
    } catch (error) {
      console.error('Delete failed:', error);
      message.error('Xóa nhân viên thất bại');
    }
  };

  const calculateWage = (employee: Employee) => {
    if (employee.wageType === 'PER_PRODUCT') {
      return employee.processedQuantity * employee.wageRate;
    }
    return employee.wageRate;
  };

  const columns: ColumnsType<Employee> = [
    {
      title: 'Mã NV',
      dataIndex: 'code',
      key: 'code',
      width: 100,
    },
    {
      title: 'Thông tin',
      key: 'info',
      width: 220,
      render: (_: unknown, record: Employee) => (
        <div>
          <Text strong>{record.fullName}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 11 }}>
            {record.phone || 'Chưa có SĐT'} • {record.role}
          </Text>
        </div>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          'Đang làm': 'success',
          'Tạm nghỉ': 'warning',
          'Nghỉ việc': 'error',
        };
        return <Tag color={colorMap[status] || 'default'}>{status}</Tag>;
      },
    },
    {
      title: 'Kiểu lương',
      dataIndex: 'wageType',
      key: 'wageType',
      width: 130,
      render: (type: string) => (
        <Tag color={type === 'PER_PRODUCT' ? 'blue' : 'cyan'}>
          {type === 'PER_PRODUCT' ? 'Theo sản phẩm' : 'Theo ngày công'}
        </Tag>
      ),
    },
    {
      title: 'Đơn giá',
      dataIndex: 'wageRate',
      key: 'wageRate',
      width: 130,
      align: 'right',
      render: (rate: number, record: Employee) => (
        <Text>{formatCurrency(rate)}</Text>
      ),
    },
    {
      title: 'Đã xử lý',
      dataIndex: 'processedQuantity',
      key: 'processedQuantity',
      width: 100,
      align: 'center',
      render: (val: number) => <Text strong>{formatInteger(val)}</Text>,
    },
    {
      title: 'Tiền công',
      key: 'totalWage',
      width: 140,
      align: 'right',
      render: (_: unknown, record: Employee) => (
        <Text strong style={{ color: '#134e4a' }}>
          {formatCurrency(calculateWage(record))}
        </Text>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 140,
      fixed: 'right',
      render: (_: unknown, record: Employee) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleOpenEdit(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa nhân viên"
            description="Bạn có chắc muốn xóa?"
            onConfirm={() => handleDelete(record)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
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

  return (
    <AdminLayout>
      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <Breadcrumb
          items={[
            { title: 'Dashboard', href: '/' },
            { title: 'Nhân công' },
          ]}
          style={{ marginBottom: 8 }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>Quản lý nhân công</Title>
            <Text type="secondary">Tổng cộng {employees.length} nhân viên</Text>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate}>
            Thêm nhân viên
          </Button>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ height: 100 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Nhân viên đang làm</Text>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#52c41a' }}>{activeEmployees}</div>
              </div>
              <Tag color="success" style={{ padding: '8px 16px', fontSize: 16 }}>Active</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ height: 100 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Sản phẩm đã xử lý</Text>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#1890ff' }}>{formatInteger(totalProcessed)}</div>
              </div>
              <Tag color="blue" style={{ padding: '8px 16px', fontSize: 16 }}>Units</Tag>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card bordered={false} style={{ height: 100 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>Tổng tiền công</Text>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#722ed1' }}>{formatCurrency(totalWage)}</div>
              </div>
              <Tag color="purple" style={{ padding: '8px 16px', fontSize: 16 }}>VND</Tag>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Input
              placeholder="Tìm kiếm theo tên, mã, vị trí..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col>
            <Button icon={<ReloadOutlined />} onClick={fetchEmployees}>
              Làm mới
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={filteredEmployees}
          rowKey="id"
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `Tổng ${total} nhân viên` }}
          size="middle"
          scroll={{ x: 1100 }}
          locale={{ emptyText: 'Chưa có nhân viên nào' }}
        />
      </Card>

      {/* Modal */}
      <Modal
        title={
          <div>
            {editingEmployee ? <EditOutlined /> : <PlusOutlined />}
            {' '}{editingEmployee ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới'}
          </div>
        }
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingEmployee ? 'Cập nhật' : 'Tạo mới'}
        cancelText="Hủy"
        confirmLoading={submitting}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 20 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Mã nhân viên" name="code" rules={[{ required: true, message: 'Vui lòng nhập mã' }]}>
                <Input placeholder="NV-001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Họ tên" name="fullName" rules={[{ required: true, message: 'Vui lòng nhập tên' }]}>
                <Input placeholder="Nguyễn Minh An" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Số điện thoại" name="phone">
                <Input placeholder="0901234567" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Vị trí" name="role" rules={[{ required: true }]}>
                <Select placeholder="Chọn vị trí">
                  {ROLES.map(role => <Option key={role} value={role}>{role}</Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Trạng thái" name="status" rules={[{ required: true }]}>
                <Select placeholder="Chọn trạng thái">
                  {STATUSES.map(status => <Option key={status} value={status}>{status}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Kiểu tính công" name="wageType" rules={[{ required: true }]}>
                <Select placeholder="Chọn kiểu">
                  <Option value="PER_PRODUCT">Theo sản phẩm</Option>
                  <Option value="PER_DAY">Theo ngày công</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Đơn giá (VNĐ)" name="wageRate" rules={[{ required: true }]}>
            <InputNumber min={0} step={1000} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </AdminLayout>
  );
}
