'use client';

import { useState, useEffect } from 'react';
import { Layout, Menu, Typography, Avatar, Dropdown, Badge, theme } from 'antd';
import {
  DashboardOutlined,
  ShoppingOutlined,
  BuildOutlined,
  TeamOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const menuItems = [
  {
    key: '/',
    icon: <DashboardOutlined />,
    label: <Link href="/">Dashboard</Link>,
  },
  {
    key: '/products',
    icon: <ShoppingOutlined />,
    label: <Link href="/products">Sản phẩm</Link>,
  },
  {
    key: '/production',
    icon: <BuildOutlined />,
    label: <Link href="/production">Sản xuất</Link>,
  },
  {
    key: '/employees',
    icon: <TeamOutlined />,
    label: <Link href="/employees">Nhân công</Link>,
  },
];

const userMenuItems = [
  {
    key: 'profile',
    icon: <UserOutlined />,
    label: 'Hồ sơ cá nhân',
  },
  {
    key: 'settings',
    icon: <SettingOutlined />,
    label: 'Cài đặt',
  },
  {
    type: 'divider' as const,
  },
  {
    key: 'logout',
    icon: <LogoutOutlined />,
    label: 'Đăng xuất',
    danger: true,
  },
];

const getPageTitle = (pathname: string) => {
  switch (pathname) {
    case '/': return 'Dashboard';
    case '/products': return 'Quản lý sản phẩm';
    case '/production': return 'Quản lý sản xuất';
    case '/employees': return 'Quản lý nhân công';
    default: return 'Trang';
  }
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { token } = theme.useToken();

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedKey = mounted ? (menuItems.find(item => pathname === item.key)?.key || '/') : '/';
  const pageTitle = mounted ? getPageTitle(pathname) : 'Dashboard';

  const handleUserMenuClick = (e: { key: string }) => {
    if (e.key === 'logout') {
      router.push('/');
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', maxWidth: '100vw', overflow: 'hidden' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={260}
        collapsedWidth={80}
        style={{
          background: token.colorBgContainer,
          borderRight: `1px solid ${token.colorBorderSecondary}`,
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
          overflow: 'auto',
          height: '100vh',
        }}
      >
        {/* Logo */}
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '0 16px' : '0 20px',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #134e4a, #3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 700,
              fontSize: 16,
              flexShrink: 0,
            }}
          >
            JW
          </div>
          {!collapsed && (
            <div style={{ marginLeft: 12, overflow: 'hidden' }}>
              <Text 
                strong 
                style={{ fontSize: 16, display: 'block', whiteSpace: 'nowrap' }}
                ellipsis
              >
                Jady Warehouse
              </Text>
              <Text type="secondary" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
                Hệ thống quản lý
              </Text>
            </div>
          )}
        </div>

        {/* Navigation */}
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{
            border: 'none',
            marginTop: 8,
            padding: '0 8px',
          }}
        />

        {/* Collapsed Info */}
        {!collapsed && (
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: 16,
              right: 16,
              padding: 16,
              background: token.colorBgElevated,
              borderRadius: 8,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 11 }}>
              Phiên bản: 1.0.0
            </Text>
            <br />
            <Text type="secondary" style={{ fontSize: 11 }}>
              Cập nhật: 09/05/2026
            </Text>
          </div>
        )}
      </Sider>

      <Layout 
        style={{ 
          marginLeft: collapsed ? 80 : 260, 
          transition: 'margin-left 0.2s',
          minHeight: '100vh',
        }}
      >
        {/* Header */}
        <Header
          style={{
            padding: '0 24px',
            background: token.colorBgContainer,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 99,
            height: 64,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: 18,
                cursor: 'pointer',
                padding: 8,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </div>

            <Text type="secondary" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
              {pageTitle}
            </Text>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            {/* Notifications */}
            <Badge count={3} size="small">
              <div
                style={{
                  fontSize: 16,
                  cursor: 'pointer',
                  padding: 8,
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: token.colorBgElevated,
                }}
              >
                <BellOutlined />
              </div>
            </Badge>

            {/* User Dropdown */}
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              placement="bottomRight"
              trigger={['click']}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: 8,
                  background: token.colorBgElevated,
                  maxWidth: 300,
                }}
              >
                <Avatar size={32} style={{ background: '#134e4a', flexShrink: 0 }}>
                  QL
                </Avatar>
                <div style={{ overflow: 'hidden' }}>
                  <Text 
                    strong 
                    style={{ fontSize: 13, display: 'block', whiteSpace: 'nowrap' }}
                    ellipsis
                  >
                    Admin
                  </Text>
                </div>
              </div>
            </Dropdown>
          </div>
        </Header>

        {/* Main Content */}
        <Content
          style={{
            padding: 24,
            background: token.colorBgLayout,
            minHeight: 'calc(100vh - 64px)',
            overflow: 'auto',
          }}
        >
          <div style={{ maxWidth: 1600, margin: '0 auto' }}>
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
