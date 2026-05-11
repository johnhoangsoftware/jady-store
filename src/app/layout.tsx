import type { Metadata } from 'next';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { Inter, Space_Grotesk } from 'next/font/google';

const headingFont = Space_Grotesk({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-heading'
});

const bodyFont = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-body'
});

export const metadata: Metadata = {
  title: 'Jady Warehouse - Hệ thống quản lý kho',
  description: 'Hệ thống quản lý kho hàng quần áo bằng Next.js và SQLite.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${headingFont.variable} ${bodyFont.variable}`}>
        <ConfigProvider
          locale={viVN}
          theme={{
            token: {
              colorPrimary: '#134e4a',
              borderRadius: 8,
              fontFamily: 'var(--font-body), -apple-system, BlinkMacSystemFont, sans-serif',
            },
            components: {
              Layout: {
                headerBg: '#ffffff',
                bodyBg: '#f5f5f5',
              },
              Menu: {
                itemBg: 'transparent',
                itemSelectedBg: 'rgba(19, 78, 74, 0.1)',
                itemSelectedColor: '#134e4a',
              },
              Table: {
                headerBg: '#fafaf9',
              },
              Card: {
                paddingLG: 20,
              },
            },
          }}
        >
          {children}
        </ConfigProvider>
      </body>
    </html>
  );
}
